package com.virtari.liquidglass

import android.content.Context
import android.graphics.Canvas
import android.view.MotionEvent
import com.facebook.react.uimanager.BackgroundStyleApplicator
import com.facebook.react.uimanager.PointerEvents
import com.facebook.react.uimanager.ReactPointerEventsView
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.views.ExpoView

// All of the drawing is in GlassLayer and GlassBackdrop, which know nothing of React Native or Expo.
class VirtariLiquidGlassModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("VirtariLiquidGlass")

    /** "lens" (Android 13 and later), "blur" (Android 12, and small devices from 13) or "none". */
    Constant("kind") { appContext.reactContext?.let { GlassSupport.kind(it) } ?: GlassSupport.NONE }

    View(VirtariGlassView::class) {
      Prop("piece") { view: VirtariGlassView, value: String? -> view.layer.setPiece(value) }
      Prop("finish") { view: VirtariGlassView, value: String? -> view.layer.setFinish(value) }
      Prop("dark") { view: VirtariGlassView, value: Boolean? -> view.layer.setDark(value == true) }
      Prop("radius") { view: VirtariGlassView, value: Float? -> view.layer.setRadius(value ?: 0f) }
      Prop("corners") { view: VirtariGlassView, value: List<Float>? -> view.layer.setCorners(value?.toFloatArray()) }
      Prop("tint") { view: VirtariGlassView, value: Int? -> view.layer.setTint(value ?: -1) }
      Prop("dye") { view: VirtariGlassView, value: Int? -> view.layer.setDye(value ?: 0) }
      Prop("interactive") { view: VirtariGlassView, value: Boolean? -> view.layer.setInteractive(value == true) }
      Prop("still") { view: VirtariGlassView, value: Boolean? -> view.layer.setStill(value == true) }
      Prop("frost") { view: VirtariGlassView, value: Float? -> view.layer.setFrost(value ?: -1f) }
      Prop("pressed") { view: VirtariGlassView, value: Boolean? -> view.layer.setPressed(value == true) }
      Prop("zoom") { view: VirtariGlassView, value: Float? -> view.layer.setZoom(value ?: 1.12f) }
      Prop("lift") { view: VirtariGlassView, value: Float? -> view.layer.setLift(value ?: 1f) }
      OnViewDidUpdateProps { view: VirtariGlassView -> view.layer.commit() }
    }
  }
}

class VirtariGlassView(context: Context, appContext: AppContext) : ExpoView(context, appContext), ReactPointerEventsView {
  val layer = GlassLayer(this)

  init {
    setWillNotDraw(false)
    // React Native paints a view's colour, border and shadow in a drawable the platform cannot read a colour from.
    GlassBackdrop.backgroundKey = { BackgroundStyleApplicator.getBackgroundColor(it) ?: 0 }
  }

  /** The glass takes no touches: React Native looks for the target behind it. */
  override val pointerEvents: PointerEvents
    get() = PointerEvents.NONE

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    layer.onAttached()
  }

  override fun onDetachedFromWindow() {
    layer.onDetached()
    super.onDetachedFromWindow()
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    layer.onSizeChanged()
  }

  override fun onDraw(canvas: Canvas) = layer.draw(canvas)

  // The platform still offers the touch on its way to the control: the glass learns where it landed and lets it pass.
  override fun dispatchTouchEvent(event: MotionEvent): Boolean = layer.touch(event)
}
