/* eslint-disable max-classes-per-file -- a stand-in for a whole library */
/**
 * A stand-in for `maplibre-gl`, which cannot run in jsdom (no WebGL): just enough of `Map` for
 * `WebGl.ts`, and controls placed in the corners the way MapLibre places them.
 */

type Control = {
    onAdd: (map: FakeMap) => HTMLElement;
    onRemove: (map: FakeMap) => void;
};

const CORNERS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];

/* Unlike MapLibre, these keep the same button across mounts: the real FullscreenControl builds a
   new one on every `onAdd`. Do not rely on them to test the focus of a built-in button. */
class FakeBuiltInControl {
    container: HTMLElement;

    constructor(kind: string) {
        this.container = document.createElement('div');
        this.container.className = `maplibregl-ctrl maplibregl-ctrl-group fake-${kind}`;
        this.container.innerHTML = '<button type="button"></button>';
    }

    onAdd() {
        return this.container;
    }

    onRemove() {
        this.container.remove();
    }
}

export class NavigationControl extends FakeBuiltInControl {
    constructor() {
        super('navigation');
    }
}

export class FullscreenControl extends FakeBuiltInControl {
    constructor() {
        super('fullscreen');
    }
}

export class Popup {
    on() {
        return this;
    }

    remove() {
        return this;
    }

    isOpen() {
        return false;
    }
}

const handler = () => ({ enable() {}, disable() {} });

/** Every map built, latest last: the test drives the one `WebGl.ts` creates. */
export const createdMaps: FakeMap[] = [];

class FakeMap {
    container: HTMLElement;

    canvas = document.createElement('canvas');

    controls = new Set<Control>();

    listeners: Record<string, Array<() => void>> = {};

    boxZoom = handler();

    doubleClickZoom = handler();

    dragPan = handler();

    dragRotate = handler();

    keyboard = handler();

    scrollZoom = handler();

    touchZoomRotate = handler();

    constructor({ container }: { container: HTMLElement }) {
        this.container = container;
        CORNERS.forEach((corner) => {
            const element = document.createElement('div');
            element.className = `maplibregl-ctrl-${corner}`;
            container.appendChild(element);
        });
        createdMaps.push(this);
    }

    on(event: string, callback: () => void) {
        this.listeners[event] = [...(this.listeners[event] ?? []), callback];
        return this;
    }

    off() {
        return this;
    }

    fire(event: string) {
        this.listeners[event]?.forEach((callback) => callback());
    }

    getStyle() {
        return { version: 8, sources: {}, layers: [] };
    }

    getCanvas() {
        return this.canvas;
    }

    getContainer() {
        return this.container;
    }

    resize() {}

    remove() {}

    // Like MapLibre: appended to a top corner, inserted first in a bottom one.
    addControl(control: Control, position = 'top-right') {
        const element = control.onAdd(this);
        const corner = this.container.querySelector(`.maplibregl-ctrl-${position}`) as HTMLElement;
        if (position.includes('bottom')) {
            corner.insertBefore(element, corner.firstChild);
        } else {
            corner.appendChild(element);
        }
        this.controls.add(control);
        return this;
    }

    removeControl(control: Control) {
        control.onRemove(this);
        this.controls.delete(control);
        return this;
    }

    hasControl(control: Control) {
        return this.controls.has(control);
    }
}

export { FakeMap as Map };

export default { Map: FakeMap, NavigationControl, FullscreenControl, Popup };
