package com.virtari.liquidglass

import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Outline
import android.graphics.Path
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.drawable.ColorDrawable
import android.view.View
import android.view.ViewGroup

/**
 * What lies behind a view, worked out from the view tree in painter's order: from the root down to the
 * view, each ancestor's background and the children it paints before the branch that leads to the view.
 * Nothing painted after the view, and not the view, is part of it, so a picture can hold another glass
 * without ever holding itself.
 *
 * `View.draw(canvas)` on a hardware canvas copies only that child's own drawing: everything below it is a
 * reference to a display list the frame keeps anyway. A change deeper down therefore shows in the picture
 * without recording it again.
 *
 * Not part of the picture: what an ancestor itself draws other than its background, the shadow of an
 * `elevation`, an ancestor's opacity, and a sibling that draws more than SLACK past its own box.
 */
internal object GlassBackdrop {
  /** What `visit` learned about the picture, to tell whether it has to be taken again. */
  class Seen {
    var key = 0L
    var dirty = false
    fun reset() { key = 1469598103934665603L; dirty = false }
    fun add(v: Int) { key = (key xor v.toLong()) * 1099511628211L }
    fun add(v: Float) = add(v.toRawBits())
  }

  /** A sibling may paint this far past its box (a shadow, a child that overflows) and still be found. In px: 32 dp. */
  var slack = 96f

  /** A colour a framework paints as a view's background without a drawable the platform can read (React Native's). */
  var backgroundKey: ((View) -> Int)? = null

  private class Scratch {
    val chain = ArrayList<View>()
    val order = ArrayList<View>()
    val regions = ArrayList<RectF>()
    val box = RectF()
    val values = FloatArray(9)
    val inverse = Matrix()
    val up = Matrix()
    val outline = Outline()
    val rect = Rect()
    val path = Path()
  }
  private val scratch = ArrayList<Scratch>()
  private var depth = 0

  /**
   * Walks from the root to `target`. With a canvas (in `target`'s coordinates) it paints what lies behind
   * `region`; without one it only reads. Either way `seen` gets the same key for the same picture.
   * False: the view is not in a tree.
   */
  fun visit(target: View, region: RectF, canvas: Canvas?, seen: Seen): Boolean {
    if (depth == scratch.size) scratch.add(Scratch())
    val s = scratch[depth++]
    try {
      return visit(target, region, canvas, seen, s)
    } finally {
      s.chain.clear()
      s.order.clear()
      depth--
    }
  }

  private fun visit(target: View, region: RectF, canvas: Canvas?, seen: Seen, s: Scratch): Boolean {
    seen.reset()
    val chain = s.chain
    var view: View = target
    while (true) {
      chain.add(view)
      view = view.parent as? View ?: break
    }
    if (chain.size < 2 || !chain[chain.size - 1].isAttachedToWindow) return false
    while (s.regions.size < chain.size) s.regions.add(RectF())
    // The region in each ancestor's coordinates, and the way from the root's coordinates to the target's.
    s.regions[0].set(region)
    s.up.reset()
    for (i in 0 until chain.size - 1) {
      val child = chain[i]
      val parent = chain[i + 1]
      val r = s.regions[i + 1]
      r.set(s.regions[i])
      val dx = (child.left - parent.scrollX).toFloat()
      val dy = (child.top - parent.scrollY).toFloat()
      if (!child.matrix.isIdentity) {
        child.matrix.mapRect(r)
        s.up.postConcat(child.matrix)
      }
      r.offset(dx, dy)
      s.up.postTranslate(dx, dy)
    }
    if (!s.up.invert(s.inverse)) return false
    val saved = canvas?.save() ?: 0
    try {
      canvas?.concat(s.inverse)
      for (i in chain.size - 1 downTo 1) {
        val parent = chain[i] as ViewGroup
        val branch = chain[i - 1]
        val need = s.regions[i]
        background(parent, canvas, seen)
        val order = ordered(parent, s.order)
        val clip = parent.clipChildren
        for (child in order) {
          if (child === branch) break
          if (child.visibility != View.VISIBLE || child.alpha <= 0f || child.width <= 0 || child.height <= 0) continue
          val dx = (child.left - parent.scrollX).toFloat()
          val dy = (child.top - parent.scrollY).toFloat()
          val box = s.box
          box.set(0f, 0f, child.width.toFloat(), child.height.toFloat())
          val turned = !child.matrix.isIdentity
          if (turned) child.matrix.mapRect(box)
          box.offset(dx, dy)
          if (!clip) box.inset(-slack, -slack)
          if (!RectF.intersects(box, need)) continue
          seen.add(System.identityHashCode(child))
          seen.add(child.left); seen.add(child.top); seen.add(child.width); seen.add(child.height)
          seen.add(child.scrollX); seen.add(child.scrollY); seen.add(child.alpha)
          if (turned) add(child.matrix, seen, s)
          if (child.isDirty) seen.dirty = true
          if (canvas != null) paint(child, dx, dy, clip, canvas, s)
        }
        seen.add(-1)
        seen.add(branch.left - parent.scrollX); seen.add(branch.top - parent.scrollY)
        if (!branch.matrix.isIdentity) add(branch.matrix, seen, s)
        if (canvas != null) {
          canvas.translate((branch.left - parent.scrollX).toFloat(), (branch.top - parent.scrollY).toFloat())
          if (!branch.matrix.isIdentity) canvas.concat(branch.matrix)
        }
      }
    } finally {
      canvas?.restoreToCount(saved)
    }
    return true
  }

  private fun add(matrix: Matrix, seen: Seen, s: Scratch) {
    matrix.getValues(s.values)
    for (v in s.values) seen.add(v)
  }

  private fun background(view: View, canvas: Canvas?, seen: Seen) {
    val background = view.background
    seen.add(view.width); seen.add(view.height)
    seen.add(if (background == null) 0 else System.identityHashCode(background))
    if (background is ColorDrawable) seen.add(background.color)
    backgroundKey?.let { seen.add(it(view)) }
    if (canvas == null || background == null) return
    // (What View does before it draws one.)
    background.setBounds(0, 0, view.width, view.height)
    background.draw(canvas)
  }

  /** The children in the order they are painted: the group's own order, then by z. */
  private fun ordered(parent: ViewGroup, out: ArrayList<View>): ArrayList<View> {
    out.clear()
    var raised = false
    for (i in 0 until parent.childCount) {
      val child = parent.getChildAt(parent.getChildDrawingOrder(i)) ?: continue
      if (child.z != 0f) raised = true
      out.add(child)
    }
    if (raised) {
      for (i in 1 until out.size) {
        val child = out[i]
        var j = i - 1
        while (j >= 0 && out[j].z > child.z) { out[j + 1] = out[j]; j-- }
        out[j + 1] = child
      }
    }
    return out
  }

  /** One child, the way its parent would paint it: `draw(canvas)` applies none of the child's own place, matrix, opacity, clip or scroll. */
  private fun paint(child: View, dx: Float, dy: Float, clip: Boolean, canvas: Canvas, s: Scratch) {
    val saved = canvas.save()
    try {
      canvas.translate(dx, dy)
      if (!child.matrix.isIdentity) canvas.concat(child.matrix)
      val w = child.width.toFloat()
      val h = child.height.toFloat()
      if (child.alpha < 1f) canvas.saveLayerAlpha(-slack, -slack, w + slack, h + slack, (child.alpha * 255f + 0.5f).toInt())
      if (clip) canvas.clipRect(0f, 0f, w, h)
      child.clipBounds?.let { canvas.clipRect(it) }
      if (child.clipToOutline) outline(child, canvas, s)
      canvas.translate(-child.scrollX.toFloat(), -child.scrollY.toFloat())
      child.draw(canvas)
    } catch (_: RuntimeException) {
      // A view that cannot be drawn outside its own pass is left out of the picture.
    } finally {
      canvas.restoreToCount(saved)
    }
  }

  private fun outline(child: View, canvas: Canvas, s: Scratch) {
    val provider = child.outlineProvider ?: return
    s.outline.setEmpty()
    provider.getOutline(child, s.outline)
    if (!s.outline.getRect(s.rect)) return
    val radius = s.outline.radius
    if (radius <= 0f) {
      canvas.clipRect(s.rect)
      return
    }
    s.path.rewind()
    s.path.addRoundRect(s.rect.left.toFloat(), s.rect.top.toFloat(), s.rect.right.toFloat(), s.rect.bottom.toFloat(), radius, radius, Path.Direction.CW)
    canvas.clipPath(s.path)
  }
}
