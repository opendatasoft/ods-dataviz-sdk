import type { IControl } from 'maplibre-gl';

import { HOST_CONTROL_CLASSNAME } from './constants';
import type { MapControl } from './types';

/**
 * A MapLibre control holding one button of the host, see `WebGlMapOptions.controls`.
 *
 * Its container does not carry `maplibregl-ctrl`: MapLibre styles any button under that class (hover
 * and active background), and the host styles this one entirely. The corner layout MapLibre gives
 * its controls is restored on the container class, in `styles/map-controls.css`.
 *
 * The elements are built once and reused: taken off the map and put back (another corner, a modal
 * popup), the button stays the same element, so it can keep the focus.
 */
export default class HostControl implements IControl {
    private container = document.createElement('div');

    private button = document.createElement('button');

    private options: MapControl;

    private renderedIcon: string | null = null;

    private hasBeenMounted = false;

    constructor(options: MapControl) {
        this.options = options;
        this.container.className = HOST_CONTROL_CLASSNAME;
        this.button.type = 'button';
        this.button.addEventListener('click', () => this.options.onClick());
        this.container.appendChild(this.button);
        this.update(options);
    }

    update(options: MapControl) {
        this.options = options;
        this.button.className = options.className ?? '';
        this.button.setAttribute('aria-label', options.label);
        this.button.title = options.label;
        if (options.icon !== this.renderedIcon) {
            this.button.innerHTML = options.icon;
            Array.from(this.button.children).forEach((icon) =>
                icon.setAttribute('aria-hidden', 'true')
            );
            this.renderedIcon = options.icon;
        }
    }

    onAdd() {
        return this.container;
    }

    onRemove() {
        this.container.remove();
    }

    /**
     * To call once the button is in the page: `autoFocus` only applies to its first mount. The map
     * mounts its controls once loaded, possibly seconds later: the button only takes the focus if
     * nothing else took it meanwhile, that is if it is still on the page body or inside the map.
     */
    afterMount(mapContainer: HTMLElement) {
        const focusedElement = document.activeElement;
        const isFocusFree =
            !focusedElement ||
            focusedElement === document.body ||
            mapContainer.contains(focusedElement);
        if (!this.hasBeenMounted && this.options.autoFocus && isFocusFree) {
            this.button.focus();
        }
        this.hasBeenMounted = true;
    }
}
