package com.virtari.liquidglass

import android.view.View
import android.view.ViewTreeObserver
import java.util.WeakHashMap

/**
 * One per window: before a frame is drawn it asks every glass whether what lies behind it changed, and
 * only then lets those take their picture again. Asking comes first for all of them because painting a
 * view clears the mark that says it changed. It never asks for a frame itself: at rest nothing runs.
 */
internal class GlassCoordinator private constructor() : ViewTreeObserver.OnPreDrawListener {
  private val layers = ArrayList<GlassLayer>()
  private val due = ArrayList<GlassLayer>()
  private var observer: ViewTreeObserver? = null

  /** How many pictures were taken, for tests. */
  var recorded = 0
    private set

  internal fun took() { recorded++ }

  override fun onPreDraw(): Boolean {
    for (i in layers.indices) if (layers[i].probe()) due.add(layers[i])
    for (i in due.indices) {
      due[i].record()
      took()
    }
    due.clear()
    return true
  }

  private fun add(layer: GlassLayer, host: View) {
    if (layers.isEmpty()) observer = host.viewTreeObserver.also { it.addOnPreDrawListener(this) }
    layers.add(layer)
  }

  private fun remove(layer: GlassLayer, host: View): Boolean {
    layers.remove(layer)
    if (layers.isNotEmpty()) return false
    observer?.takeIf { it.isAlive }?.removeOnPreDrawListener(this)
    host.viewTreeObserver.takeIf { it.isAlive }?.removeOnPreDrawListener(this)
    observer = null
    return true
  }

  companion object {
    private val byRoot = WeakHashMap<View, GlassCoordinator>()

    fun attach(layer: GlassLayer, host: View): GlassCoordinator {
      val root = host.rootView
      val found = byRoot[root] ?: GlassCoordinator().also { byRoot[root] = it }
      found.add(layer, host)
      return found
    }

    fun detach(coordinator: GlassCoordinator, layer: GlassLayer, host: View) {
      if (coordinator.remove(layer, host)) byRoot.values.remove(coordinator)
    }

    /** The coordinator of a view's window, for tests. */
    fun of(view: View): GlassCoordinator? = byRoot[view.rootView]
  }
}
