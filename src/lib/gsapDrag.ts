import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { gsap } from './gsap'

/**
 * Draggable and InertiaPlugin, registered on the shared GSAP instance. Kept apart from
 * lib/gsap so only the pages that drag things (the 360° turntable) load them.
 */
gsap.registerPlugin(Draggable, InertiaPlugin)

export { Draggable, InertiaPlugin }
