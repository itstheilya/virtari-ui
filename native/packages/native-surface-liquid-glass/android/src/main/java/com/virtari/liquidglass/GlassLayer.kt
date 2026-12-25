package com.virtari.liquidglass

import android.app.ActivityManager
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ColorMatrix
import android.graphics.ColorMatrixColorFilter
import android.graphics.LinearGradient
import android.graphics.Outline
import android.graphics.Paint
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.RenderEffect
import android.graphics.RenderNode
import android.graphics.RuntimeShader
import android.graphics.Shader
import android.os.Build
import android.os.SystemClock
import android.view.Choreographer
import android.view.MotionEvent
import android.view.View
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min

/** What a device draws: the lens from Android 13, a blur on Android 12, nothing of ours below. */
object GlassSupport {
  const val LENS = "lens"
  const val BLUR = "blur"
  const val NONE = "none"

  /** For tests: what `kind` answers, whatever the device. */
  @JvmStatic var forced: String? = null

  @JvmStatic fun kind(context: Context): String {
    forced?.let { return it }
    val sdk = Build.VERSION.SDK_INT
    if (sdk < 31) return NONE
    val small = (context.getSystemService(Context.ACTIVITY_SERVICE) as? ActivityManager)?.isLowRamDevice == true
    return if (sdk >= 33) (if (small) BLUR else LENS) else if (small) NONE else BLUR
  }
}

/**
 * One piece of glass, drawn by the view that hosts it. The host forwards `onAttachedToWindow`,
 * `onDetachedFromWindow`, `onSizeChanged`, `onDraw` and `dispatchTouchEvent`, and must draw (`setWillNotDraw(false)`).
 *
 * The picture of what lies behind is recorded into a RenderNode of its own (see GlassBackdrop), and the
 * lens runs on that node as a RenderEffect, so the frame's own drawing is used and nothing is copied to a bitmap.
 */
class GlassLayer(private val host: View) {
  private val kind = if (Build.VERSION.SDK_INT >= 31) GlassSupport.kind(host.context) else GlassSupport.NONE
  private val density = host.resources.displayMetrics.density
  private val node: RenderNode? = if (Build.VERSION.SDK_INT >= 31 && kind != GlassSupport.NONE) RenderNode("VirtariGlass") else null
  private val region = RectF()
  private val seen = GlassBackdrop.Seen()
  private val visible = Rect()
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG)
  private var coordinator: GlassCoordinator? = null
  private var key = 0L
  private var recorded = false
  private var changed = true

  private var piece = CARD
  private var paneCover = GlassCover.PANE
  private var paneBlur = GlassCover.PANE_BLUR
  private var dark = false
  private var radius = 0f
  private var corners: FloatArray? = null
  private var tint = Color.WHITE
  private var dye = Color.TRANSPARENT
  private var interactive = false
  private var still = false
  private var frost = -1f
  private var lift = 1f
  private var finish = LIVE
  private var zoom = LENS_ZOOM

  // Held glass keeps a picture while things move. The lens stays on `node`, so a glass in front that took this one
  // into its own picture keeps finding it: only what `node` shows changes, and `before` fades out over it.
  private var content: RenderNode? = null
  private var before: RenderNode? = null
  private var past: RenderNode? = null
  private var fade = 1f
  /** The picture was taken with a part of the glass out of sight, where there may be nothing behind it to show. */
  private var partial = false
  private var waiting = false
  private var waitingSince = 0L
  private var waitingKey = 0L
  private val rest = Runnable { rested() }

  // Light glass and the blur: the outline, the line its rim is drawn on and the paint of it, made once per size.
  private val whole = Path()
  private val shape = Path()
  private var rim: Paint? = null
  private var shine: Paint? = null

  // The light of a press: how bright, how far it has spread, where it landed (px from the centre).
  private var glow = 0f
  private var white = 0f
  private var spread = 0f
  private var glowX = 0f
  private var glowY = 0f
  private var held = false
  private var hold = 0f
  private var lastFrame = 0L
  private var running = false
  private var shining = false
  /** The lens is what is drawn, and not the blur. */
  private var bends = kind == GlassSupport.LENS

  // Clear glass over text: how far it has taken the cover and the blur that keep its own label readable (0 to 1),
  // and where that is going. It comes at once, and leaves only after text has been gone for a while.
  private var over = 0f
  private var overTo = 0f
  private var settled = false
  private var leaving = false
  private val gone = Runnable { leaving = false; aim(0f, false) }
  private val tick = Choreographer.FrameCallback { now -> step(now) }

  fun setPiece(value: String?) = set {
    piece = when (value) { "control" -> CONTROL; "pane", "notice", "sheet" -> PANE; "lens" -> LENS; else -> CARD }
    // A menu, a toast and a dialog are one glass, each covering more than the one before.
    paneCover = when (value) { "sheet" -> GlassCover.SHEET; "notice" -> GlassCover.NOTICE; else -> GlassCover.PANE }
    paneBlur = when (value) { "sheet" -> GlassCover.SHEET_BLUR; "notice" -> GlassCover.NOTICE_BLUR; else -> GlassCover.PANE_BLUR }
  }
  fun setDark(value: Boolean) = set { dark = value }
  fun setRadius(value: Float) = set { radius = value }
  /** Top left, top right, bottom right, bottom left, in dp. Null: `radius` in all four. */
  fun setCorners(value: FloatArray?) = set { corners = value?.takeIf { it.size == 4 } }
  fun setTint(value: Int) = set { tint = value }
  fun setDye(value: Int) = set { dye = value }
  fun setInteractive(value: Boolean) = set { interactive = value }
  fun setStill(value: Boolean) = set { still = value; if (value) { glow = 0f; white = 0f; hold = 0f; over = overTo } }
  /** The blur of what lies behind, a gaussian deviation in dp. Negative: the piece's own (a pane is frosted, the others are clear and frost themselves over text). */
  fun setFrost(value: Float) = set { frost = value }
  /**
   * What the piece costs. Null: live, a new picture whenever what lies behind it changes. "held": the same glass, but the
   * picture is kept while things move and taken again once they rest, so a scroll only moves it. "light": the tint at its
   * own opacity, a soft shine and a lit rim, which never look at what lies behind them.
   */
  fun setFinish(value: String?) = set { finish = when (value) { "light" -> LIGHT; "held" -> HELD; else -> LIVE } }
  /** A lens only: how large it shows what lies under it. Below 1 it draws it in, with the page around it, and its rim looks back at it. */
  fun setZoom(value: Float) = set { zoom = value }
  /** A lens only: 0 draws nothing, 1 is the whole drop. Applied at once, for it is animated. */
  fun setLift(value: Float) {
    if (value == lift) return
    val shown = lift > HIDDEN
    lift = value
    if (piece != LENS) return
    if (shown || value > HIDDEN) {
      apply()
      host.invalidate()
    }
  }
  /** The control is held: the light stays until it is let go. Where no touch reached the glass, it is lit at its centre. */
  fun setPressed(value: Boolean) {
    if (value == held) return
    held = value
    if (value && hold <= 0f && glow < 0.01f) press(host.width / 2f, host.height / 2f)
    else if (interactive && !still) wake()
  }

  private inline fun set(change: () -> Unit) {
    change()
    changed = true
  }

  /** After a batch of setters. */
  fun commit() {
    if (!changed) return
    changed = false
    rim = null
    if (finish == LIGHT) leave() else if (host.isAttachedToWindow) onAttached()
    apply()
    host.invalidate()
  }

  fun onAttached() {
    if (node == null || coordinator != null || finish == LIGHT) return
    GlassBackdrop.slack = 32f * density
    GlassBackdrop.textOverlap = 4f * density
    coordinator = GlassCoordinator.attach(this, host)
    recorded = false
  }

  fun onDetached() = leave()

  private fun leave() {
    coordinator?.let { GlassCoordinator.detach(it, this, host) }
    coordinator = null
    if (running) Choreographer.getInstance().removeFrameCallback(tick)
    running = false
    glow = 0f
    white = 0f
    hold = 0f
    host.removeCallbacks(gone)
    unwait()
    faded()
    content?.discardDisplayList()
    leaving = false
    settled = false
    over = 0f
    overTo = 0f
    recorded = false
    key = 0L
    node?.discardDisplayList()
  }

  fun onSizeChanged() {
    recorded = false
    unwait()
    faded()
    rim = null
    apply()
  }

  /** A touch passes through: the glass only learns where it landed. Always false for the host to return. */
  fun touch(event: MotionEvent): Boolean {
    if (interactive && !still && event.actionMasked == MotionEvent.ACTION_DOWN) press(event.x, event.y)
    return false
  }

  fun draw(canvas: Canvas) {
    val w = host.width
    val h = host.height
    if (w <= 0 || h <= 0 || (piece == LENS && lift <= HIDDEN)) return
    if (finish == LIGHT) return light(canvas, w.toFloat(), h.toFloat())
    if (node == null || !canvas.isHardwareAccelerated) {
      if (piece != LENS) flat(canvas, w.toFloat(), h.toFloat())
      return
    }
    // The first frame after it is attached or resized: the picture is taken here, behind everything already painted.
    if (!recorded && inSight()) record()
    // The lens rounds itself and lights its own rim. A blur does neither.
    if (bends) return picture(canvas, node)
    val line = rim ?: rimOf(w.toFloat(), h.toFloat())
    if (corners == null) picture(canvas, node)
    else {
      val saved = canvas.save()
      canvas.clipPath(whole)
      picture(canvas, node)
      canvas.restoreToCount(saved)
    }
    canvas.drawPath(shape, line)
  }

  private fun picture(canvas: Canvas, node: RenderNode) {
    canvas.drawRenderNode(node)
    val old = before ?: return
    if (fade >= 1f) return
    old.setAlpha(1f - fade)
    canvas.drawRenderNode(old)
  }

  /** The tint as it is given, which holds the contrast alone, a shine that falls from the top, and the rim. */
  private fun light(canvas: Canvas, w: Float, h: Float) {
    val line = rim ?: rimOf(w, h)
    paint.color = tint
    canvas.drawPath(whole, paint)
    shine?.let { canvas.drawPath(whole, it) }
    canvas.drawPath(shape, line)
  }

  /**
   * A line of light along the edge, brightest at the top left, less at the lower right, and nearly gone in the two
   * corners between them.
   */
  private fun rimOf(w: Float, h: Float): Paint {
    val least = min(w, h) / 2f
    val c = corners
    val at = { i: Int -> min((c?.get(i) ?: radius) * density, least) }
    val round = floatArrayOf(at(0), at(0), at(1), at(1), at(2), at(2), at(3), at(3))
    val half = density * RIM / 2f
    whole.rewind()
    whole.addRoundRect(0f, 0f, w, h, round, Path.Direction.CW)
    shape.rewind()
    shape.addRoundRect(half, half, w - half, h - half, FloatArray(8) { max(round[it] - half, 0f) }, Path.Direction.CW)
    // Along (h, w) the top right and the lower left corner of any shape lie halfway.
    val k = 2f * w * h / (w * w + h * h)
    val shine = if (dark) RIM_DARK else RIM_LIGHT
    val white = { share: Float -> Color.argb((255 * shine * share).toInt(), 255, 255, 255) }
    this.shine = (this.shine ?: Paint(Paint.ANTI_ALIAS_FLAG)).apply {
      val top = Color.argb((255 * if (dark) SHINE_DARK else SHINE_LIGHT).toInt(), 255, 255, 255)
      shader = LinearGradient(0f, 0f, 0f, min(h * 0.5f, SHINE_TALLEST * density), top, 0x00ffffff, Shader.TileMode.CLAMP)
    }
    return (rim ?: Paint(Paint.ANTI_ALIAS_FLAG)).apply {
      style = Paint.Style.STROKE
      strokeWidth = density * RIM
      shader = LinearGradient(0f, 0f, h * k, w * k, intArrayOf(white(1f), white(0.8f), white(0.2f), white(0.45f), white(0.6f)), floatArrayOf(0f, 0.42f, 0.5f, 0.58f, 1f), Shader.TileMode.CLAMP)
      rim = this
    }
  }

  /** Whether the picture has to be taken again. Asked before each frame; paints nothing. */
  internal fun probe(): Boolean {
    if (node == null || host.width <= 0 || host.height <= 0 || (piece == LENS && lift <= HIDDEN) || !inSight()) {
      // Out of sight (scrolled away, hidden, a lens at rest): the node is emptied, so the renderer keeps no
      // layer for it. The host still refers to it, and it is filled again the frame it comes back.
      if (recorded) {
        node?.discardDisplayList()
        content?.discardDisplayList()
        unwait()
        faded()
      }
      recorded = false
      key = 0L
      return false
    }
    // Something moves already: nothing is looked at until it may have come to rest.
    if (recorded && waiting) return false
    if (!GlassBackdrop.visit(host, region, null, seen)) return false
    if (!recorded) return true
    if (!seen.dirty && seen.key == key) return false
    // Glass that is still coming into view is live: what it holds has no page behind the part that was out of sight.
    if (finish != HELD || partial) return true
    waiting = true
    waitingSince = SystemClock.uptimeMillis()
    await()
    return false
  }

  private fun await() {
    waitingKey = seen.key
    // (A few frames apart from one glass to the next, so that they are not all drawn in one.)
    host.postDelayed(rest, REST_MS + System.identityHashCode(this) % 4 * 16L)
  }

  private fun unwait() {
    if (waiting) host.removeCallbacks(rest)
    waiting = false
  }

  /** Held glass, a moment after something moved: takes its picture again if all is still, or if it has waited long enough. */
  private fun rested() {
    if (!recorded || !inSight() || !GlassBackdrop.visit(host, region, null, seen)) {
      waiting = false
      return
    }
    if (seen.key != waitingKey && SystemClock.uptimeMillis() - waitingSince < REST_MOST_MS) return await()
    waiting = false
    if (!still) keep()
    record()
    coordinator?.took()
    host.invalidate()
    if (!still) wake()
  }

  /** What the glass shows now becomes the picture that fades out. */
  private fun keep() {
    val node = node ?: return
    val shown = content ?: return
    val old = before ?: RenderNode("VirtariGlassBefore").also { before = it }
    content = past ?: RenderNode("VirtariGlassPicture")
    past = shown
    old.setPosition(node.left, node.top, node.right, node.bottom)
    dress(old)
    old.beginRecording().drawRenderNode(shown)
    old.endRecording()
    fade = 0f
  }

  private fun faded() {
    fade = 1f
    before?.discardDisplayList()
    past?.discardDisplayList()
  }

  private fun inSight(): Boolean = host.isShown && host.getGlobalVisibleRect(visible)

  internal fun record() {
    val node = node ?: return
    if (region.isEmpty) apply()
    val into = if (finish == HELD) content ?: RenderNode("VirtariGlassPicture").also { content = it } else node
    if (into !== node) into.setPosition(0, 0, node.width, node.height)
    val canvas = into.beginRecording()
    try {
      canvas.translate(-region.left, -region.top)
      GlassBackdrop.visit(host, region, canvas, seen, clears())
    } finally {
      into.endRecording()
    }
    if (into !== node) {
      node.beginRecording().drawRenderNode(into)
      node.endRecording()
    }
    key = seen.key
    recorded = true
    partial = visible.width() < host.width - 1 || visible.height() < host.height - 1
    if (seen.sure) found(seen.text)
    settled = true
  }

  /** Clear glass that looks after its own label: a control or a card drawn by the lens, with no frost of its owner's. */
  private fun clears(): Boolean = bends && frost < 0f && (piece == CONTROL || piece == CARD)

  /** How far the glass is frosted for the text behind it, 0 to 1. */
  internal val frosted: Float get() = if (clears()) over else 0f

  private fun found(text: Boolean) {
    if (text) {
      if (leaving) host.removeCallbacks(gone)
      leaving = false
      aim(1f, true)
    } else if (overTo > 0f && !leaving) {
      // A gap between two lines scrolling by is not the end of the text.
      leaving = true
      host.postDelayed(gone, OVER_LEAVE_MS)
    }
  }

  /** `drawing`: a frame is being prepared, so the new look is in it without asking for another. */
  private fun aim(to: Float, drawing: Boolean) {
    if (overTo == to) return
    overTo = to
    if (still || !settled) {
      over = to
      apply()
      if (!drawing) host.invalidate()
    } else wake()
  }

  /** Software drawing (a screenshot into a bitmap) and devices without the lens: the surface colour. */
  private fun flat(canvas: Canvas, w: Float, h: Float) {
    paint.color = tint
    paint.alpha = (255 * if (dark) GlassBlur.COVER_DARK else GlassBlur.COVER_LIGHT).toInt()
    val r = min(radius * density, min(w, h) / 2f)
    canvas.drawRoundRect(0f, 0f, w, h, r, r, paint)
  }

  /** Places the node and gives the lens its values. */
  private fun apply() {
    val node = node ?: return
    if (finish == LIGHT) return
    val w = host.width.toFloat()
    val h = host.height.toFloat()
    if (w <= 0f || h <= 0f) return
    val lens = piece == LENS
    // A lens has room around it: for its shadow, and for what its rim faces.
    val padX = if (lens) LENS_SIDE * density else 0f
    val padTop = if (lens) h * 0.3f + 6f * density else 0f
    val padBottom = if (lens) h * 1.1f + 8f * density else 0f
    // (A node with another place needs its picture taken again.)
    if (node.setPosition((-padX).toInt(), (-padTop).toInt(), (w + padX).toInt(), (h + padBottom).toInt())) recorded = false
    region.set(node.left.toFloat(), node.top.toFloat(), node.right.toFloat(), node.bottom.toFloat())
    dress(node)
  }

  /** The lens, or the blur where there is none, with the values of now. */
  private fun dress(node: RenderNode) {
    val w = host.width.toFloat()
    val h = host.height.toFloat()
    val blur = (if (frost >= 0f) frost else when (piece) {
      PANE -> paneBlur
      CONTROL -> GlassCover.CONTROL_TEXT_BLUR * frosted
      CARD -> GlassCover.CARD_TEXT_BLUR * frosted
      else -> 0f
    }) * density
    val lensEffect = if (Build.VERSION.SDK_INT >= 33 && kind == GlassSupport.LENS) GlassLens.effect(this, w, h, blur) else null
    bends = lensEffect != null
    if (lensEffect != null) {
      node.setRenderEffect(lensEffect)
    } else {
      // (An outline rounds all four corners alike: a blur with corners apart is clipped as it is drawn.)
      val r = if (corners != null) 0f else min(radius * density, min(w, h) / 2f)
      outline.setRoundRect(0, 0, w.toInt(), h.toInt(), r)
      node.setOutline(outline)
      node.setClipToOutline(true)
      val cover = max(if (dark) GlassBlur.COVER_DARK else GlassBlur.COVER_LIGHT, if (piece == PANE) paneCover else 0f)
      node.setRenderEffect(GlassBlur.effect(tint, cover, max(blur, GlassBlur.SIGMA * density)))
    }
  }
  private val outline = Outline()

  private fun press(x: Float, y: Float) {
    if (!interactive || still || node == null || finish == LIGHT) return
    glowX = x - host.width / 2f
    glowY = y - host.height / 2f
    spread = 0f
    hold = GLOW_HOLD
    wake()
  }

  private fun wake() {
    if (running || still || finish == LIGHT || !host.isAttachedToWindow) return
    running = true
    lastFrame = 0L
    Choreographer.getInstance().postFrameCallback(tick)
  }

  // The kit's timing. A press lets light in where it lands: it comes up fast, stays a moment, then fades as it
  // spreads. Under it lies a soft white that stays while the control is held. Nothing runs once both have settled.
  private fun step(now: Long) {
    val dt = if (lastFrame == 0L) 1f / 60f else min((now - lastFrame) / 1e9f, 0.05f)
    lastFrame = now
    hold = max(hold - dt, 0f)
    val flash = hold > 0f
    val on = held || flash
    val rise = GLOW_RISE + (GLOW_RISE_SMALL - GLOW_RISE) * small()
    glow += ((if (flash) 1f else 0f) - glow) * (1f - exp(-(if (flash) rise else GLOW_FADE) * dt))
    white += ((if (on) 1f else 0f) - white) * (1f - exp(-(if (on) LIGHT_RISE else GLOW_FADE) * dt))
    if (!flash) spread += (1f - spread) * (1f - exp(-GLOW_SPREAD_SPEED * dt))
    val lit = flash || glow > 0.004f || (if (on) white < 0.996f else white > 0.004f)
    if (!lit) {
      glow = 0f
      white = if (on) 1f else 0f
    }
    if (over != overTo) {
      over += (overTo - over) * (1f - exp(-(if (overTo > over) OVER_IN else OVER_OUT) * dt))
      if (abs(overTo - over) < 0.01f) over = overTo
    }
    if (fade < 1f) {
      fade = min(fade + dt / FADE, 1f)
      if (fade >= 1f) faded()
    }
    val dressed = shining || lit || over != overTo
    shining = lit || over != overTo
    running = shining || fade < 1f
    if (dressed) apply()
    host.invalidate()
    if (running) Choreographer.getInstance().postFrameCallback(tick)
  }

  /** 1 for a control about as wide as it is tall, 0 from three times as wide: the light stays close on a small one. */
  private fun small(): Float = 1f - ((host.width / max(host.height, 1).toFloat() - 2f)).coerceIn(0f, 1f)

  /** The lens's values for this piece, in device px. Android 13 and later. */
  internal fun uniforms(shader: RuntimeShader, w: Float, h: Float) {
    val hx = w / 2f
    val hy = h / 2f
    val least = min(hx, hy)
    val pc = if (piece == LENS) lift.coerceIn(0f, 1.25f) else 1f
    val swell = if (piece == LENS) 1f + 0.35f * min(pc, 1f) else 1f
    // Shading is designed for a lens 120 units tall (a lens over an option of 80). Tall glass keeps the rim of a control.
    val unit = when (piece) {
      LENS -> h / (80f * swell)
      else -> min(h, UNIT_TALLEST * density) / 120f
    }
    val c = corners
    val tl = min((c?.get(0) ?: radius) * density, least)
    val tr = min((c?.get(1) ?: radius) * density, least)
    val br = min((c?.get(2) ?: radius) * density, least)
    val bl = min((c?.get(3) ?: radius) * density, least)
    val round = max(max(tl, tr), max(br, bl))
    val pill = round >= least - 0.5f
    shader.setFloatUniform("uSize", region.width(), region.height())
    shader.setFloatUniform("uCenter", hx - region.left, hy - region.top)
    shader.setFloatUniform("uHalf", hx, hy)
    shader.setFloatUniform("uCorners", tl, tr, br, bl)
    val o = frosted
    val cover = when (piece) {
      CONTROL -> GlassCover.CONTROL + (GlassCover.CONTROL_TEXT - GlassCover.CONTROL) * o
      PANE -> paneCover
      LENS -> 0f
      else -> GlassCover.CARD + (GlassCover.CARD_TEXT - GlassCover.CARD) * o
    }
    shader.setFloatUniform("uTint", Color.red(tint) / 255f, Color.green(tint) / 255f, Color.blue(tint) / 255f, cover)
    shader.setFloatUniform("uDye", Color.red(dye) / 255f, Color.green(dye) / 255f, Color.blue(dye) / 255f, if (piece == LENS) 0f else Color.alpha(dye) / 255f)
    // A lens reads the labels as part of its picture: their ink is left as it is.
    if (piece == LENS) shader.setFloatUniform("uTone", -1f, 0.01f, 0f)
    else if (dark) shader.setFloatUniform("uTone", GlassTone.DARK_CEILING, GlassTone.DARK_KNEE, 1f)
    else shader.setFloatUniform("uTone", GlassTone.LIGHT_FLOOR, GlassTone.LIGHT_KNEE, 0f)
    if (piece == PANE) {
      val metrics = host.resources.displayMetrics
      shader.setFloatUniform("uRadial", 0.065f * metrics.widthPixels, 0.065f * metrics.heightPixels)
      shader.setFloatUniform("uDepth", max(least * 0.7f, 1f))
      return
    }
    val deep = (if (piece == LENS) 33.6f + (55.8f - 33.6f) * pc else 50.4f) * unit
    shader.setFloatUniform("uUnit", unit)
    shader.setFloatUniform("uBevel", max(if (pill) deep else min(deep, round * 1.2f), 2f * unit))
    shader.setFloatUniform("uStrength", when (piece) { CARD -> 0.45f; LENS -> pc; else -> 1f })
    val reach = (1.65f + (0.7f - 1.65f) * small() + (3f + (0.7f - 3f) * small()) * spread) * h
    shader.setFloatUniform("uGlow", glowX, glowY, reach, GLOW_AMOUNT * glow)
    shader.setFloatUniform("uWhite", (0.9f * max(w, h)).coerceIn(36f * density, 180f * density), (if (dark) 0.16f else 0.3f) * white)
    if (piece == CARD) {
      val bezel = min(0.22f * least, BEZEL_WIDEST * density)
      shader.setFloatUniform("uBezel", bezel, 0.8f * bezel, 0.12f)
      shader.setFloatUniform("uField", min(max(tl, bezel), least), min(max(tr, bezel), least), min(max(br, bezel), least), min(max(bl, bezel), least))
      return
    }
    val shrinks = piece == LENS && zoom < 1f
    val band = if (shrinks) KNOB_BAND * h else deep * 0.35f
    shader.setFloatUniform("uBand", band)
    shader.setFloatUniform("uField", min(max(tl, band), least), min(max(tr, band), least), min(max(br, band), least), min(max(bl, band), least))
    if (piece == CONTROL) {
      shader.setFloatUniform("uRefract", 44f * unit)
      shader.setFloatUniform("uSplit", 0.12f * 0.35f)
      return
    }
    // The lens grows from nothing: its bend, its magnification, its light and its shadow all come with the lift.
    shader.setFloatUniform("uRefract", if (shrinks) KNOB_BEND * h * pc else (6f + 31f * pc) * 0.9f * unit * min(pc * 8f, 1f))
    shader.setFloatUniform("uSplit", 0.12f * 0.35f * pc)
    shader.setFloatUniform("uLens", (zoom - 1f) * pc, 0.58f * least, min(0.55f * h, LENS_SIDE * density))
    shader.setFloatUniform("uShadow", 0.12f * (0.55f + 0.45f * pc) * pc, 30.6f * (0.6f + 0.4f * pc) * unit, 19.8f * (0.5f + 0.5f * pc) * unit)
  }

  internal val program: String
    get() = when (piece) { CONTROL -> GlassShaders.CONTROL; PANE -> GlassShaders.PANE; LENS -> GlassShaders.LENS; else -> GlassShaders.CARD }

  private companion object {
    const val CONTROL = 0
    const val CARD = 1
    const val PANE = 2
    const val LENS = 3
    /** Below this lift a lens draws nothing at all. */
    const val HIDDEN = 0.002f
    const val LIVE = 0
    const val HELD = 1
    const val LIGHT = 2
    /** Held glass: how long everything has to be still, and how long it waits at most while something keeps moving. */
    const val REST_MS = 120L
    const val REST_MOST_MS = 800L
    /** Seconds in which the picture before fades out over the new one. */
    const val FADE = 0.12f
    /** Light glass: the shine at the top (LIQUID_OPTICS.shine), and how far it falls at most, in dp. */
    const val SHINE_LIGHT = 0.4f
    const val SHINE_DARK = 0.08f
    const val SHINE_TALLEST = 28f
    /** The rim of light glass and the blur: its width in dp, and how white it is at its brightest (LIQUID_OPTICS.rim). */
    const val RIM = 1f
    const val RIM_LIGHT = 0.9f
    const val RIM_DARK = 0.38f
    const val LENS_SIDE = 24f
    const val LENS_ZOOM = 1.12f
    /** A lens that draws in what it lies on: how wide its rim is and how far that looks, in heights of the lens. */
    const val KNOB_BAND = 0.12f
    const val KNOB_BEND = 0.62f
    const val UNIT_TALLEST = 64f
    const val BEZEL_WIDEST = 36f
    // GLOW in the kit's engine.
    const val GLOW_AMOUNT = 3.55f
    const val GLOW_HOLD = 0.2f
    const val GLOW_RISE = 60f
    const val GLOW_RISE_SMALL = 24f
    const val GLOW_FADE = 5.5f
    const val GLOW_SPREAD_SPEED = 5f
    /** The white under a press comes up in about a quarter of a second. */
    const val LIGHT_RISE = 12f
    // OVER_TEXT in the kit's layer: how fast the cover comes and goes (per second), and how long text has to be gone.
    const val OVER_IN = 14f
    const val OVER_OUT = 7f
    const val OVER_LEAVE_MS = 500L
  }
}

/** Android 13 and later: the AGSL lens. One compiled program per piece, shared by every glass. */
internal object GlassLens {
  private val shaders = HashMap<String, RuntimeShader>()

  private var broken = false

  /** Null where the device's compiler turns the program down: the glass is then the blur. */
  fun effect(layer: GlassLayer, w: Float, h: Float, blur: Float): RenderEffect? {
    if (broken) return null
    val shader = try {
      shaders.getOrPut(layer.program) { RuntimeShader(layer.program) }
    } catch (_: IllegalArgumentException) {
      broken = true
      return null
    }
    layer.uniforms(shader, w, h)
    // (The effect keeps the values the shader has now.)
    val lens = RenderEffect.createRuntimeShaderEffect(shader, "content")
    return if (blur > 0.5f) RenderEffect.createChainEffect(lens, GlassBlur.blur(blur)) else lens
  }
}

/** Android 12: the picture blurred and laid under the surface colour, thick enough for primary ink. No bend. */
internal object GlassBlur {
  // Mirrored in src/AndroidGlass.tsx (GLASS_TONE).
  const val COVER_LIGHT = 0.62f
  const val COVER_DARK = 0.74f
  /** A gaussian deviation in dp. */
  const val SIGMA = 12f

  /** `sigma` in px. (The platform takes a radius: sigma = 0.57735 radius + 0.5.) */
  fun blur(sigma: Float): RenderEffect {
    val radius = max((sigma - 0.5f) / 0.57735f, 0.1f)
    return RenderEffect.createBlurEffect(radius, radius, Shader.TileMode.CLAMP)
  }

  fun effect(tint: Int, a: Float, sigma: Float): RenderEffect {
    val k = 1f - a
    val mix = ColorMatrix(floatArrayOf(
      k, 0f, 0f, 0f, Color.red(tint) * a,
      0f, k, 0f, 0f, Color.green(tint) * a,
      0f, 0f, k, 0f, Color.blue(tint) * a,
      0f, 0f, 0f, 1f, 0f,
    ))
    return RenderEffect.createColorFilterEffect(ColorMatrixColorFilter(mix), blur(sigma))
  }
}
