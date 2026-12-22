import type { ControlPosition } from 'maplibre-gl';
import MapPOI from '../src/components/Map/WebGl/WebGl';
import type { MapControl } from '../src/components/Map/WebGl/types';
import { createdMaps } from './fakeMaplibre';

jest.mock('maplibre-gl', () => jest.requireActual('./fakeMaplibre'));

const ICON = '<svg viewBox="0 0 16 16"><path fill="currentColor" d="M0 0h16v16H0z"/></svg>';

class ResizeObserverStub {
    observe() {}

    disconnect() {}
}

let container: HTMLElement;

/** Mounts a map the way `WebGl.svelte` does: options first, then the map, then its `load` event. */
function createMap({
    controls,
    controlPosition,
}: { controls?: MapControl[]; controlPosition?: ControlPosition } = {}) {
    const map = new MapPOI();
    map.toggleInteractivity('enable', {});
    map.setControlPosition(controlPosition);
    map.setControls(controls);
    map.initialize('style', container, {});
    createdMaps[createdMaps.length - 1].fire('load');
    return map;
}

/** What each corner shows, in DOM order: a host button by its label, MapLibre's by their kind. */
function cornerContent(position: ControlPosition = 'top-right') {
    const corner = container.querySelector(`.maplibregl-ctrl-${position}`) as HTMLElement;
    return Array.from(corner.children).map((element) => {
        if (element.classList.contains('fake-navigation')) return 'zoom';
        if (element.classList.contains('fake-fullscreen')) return 'fullscreen';
        return element.querySelector('button')?.getAttribute('aria-label');
    });
}

const getButton = (label: string) =>
    container.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;

const control = (label: string, extra: Partial<MapControl> = {}): MapControl => ({
    label,
    icon: ICON,
    onClick: () => {},
    ...extra,
});

beforeAll(() => {
    globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
});

beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
});

afterEach(() => {
    container.remove();
});

describe('Map controls', () => {
    test('host buttons come first in the corner, before zoom and fullscreen', () => {
        createMap({ controls: [control('Show as table'), control('Other')] });

        expect(cornerContent()).toEqual(['Show as table', 'Other', 'zoom', 'fullscreen']);
    });

    test('host buttons come first in a bottom corner too, zoom and fullscreen keeping their order', () => {
        createMap({ controlPosition: 'bottom-left', controls: [control('A'), control('B')] });

        // MapLibre inserts first in a bottom corner, so fullscreen already came before zoom there.
        expect(cornerContent('bottom-left')).toEqual(['A', 'B', 'fullscreen', 'zoom']);
    });

    test('host buttons stay first when controlPosition changes', () => {
        const map = createMap({ controls: [control('Show as table')] });

        // Same order of addition in both top corners: only the corner changes
        map.setControlPosition('top-left');
        expect(cornerContent('top-right')).toEqual([]);
        expect(cornerContent('top-left')).toEqual(['Show as table', 'zoom', 'fullscreen']);

        map.setControlPosition('bottom-right');
        expect(cornerContent('top-left')).toEqual([]);
        expect(cornerContent('bottom-right')).toEqual(['Show as table', 'fullscreen', 'zoom']);
    });

    test('a host button is a native button named by its label, with the host class and a hidden icon', () => {
        const onClick = jest.fn();
        createMap({
            controls: [control('Show as table', { onClick, className: 'rods-button icon-size' })],
        });

        const button = getButton('Show as table');
        expect(button.type).toBe('button');
        expect(button.title).toBe('Show as table');
        expect(button.className).toBe('rods-button icon-size');
        const svg = button.querySelector('svg') as SVGElement;
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        // Inserted as is: no size set on the icon
        expect(svg.hasAttribute('width')).toBe(false);
        expect(svg.hasAttribute('height')).toBe(false);
        expect(svg.getAttribute('viewBox')).toBe('0 0 16 16');

        button.click();
        expect(onClick).toHaveBeenCalledTimes(1);
    });

    test('a host button sits in its own container, outside the MapLibre control group', () => {
        createMap({ controls: [control('Show as table')] });

        const wrapper = getButton('Show as table').parentElement as HTMLElement;
        expect(wrapper.children).toHaveLength(1);
        expect(wrapper.classList.contains('maplibregl-ctrl')).toBe(false);
        expect(wrapper.classList.contains('maplibregl-ctrl-group')).toBe(false);
    });

    test('changing a control updates its button in place', () => {
        const firstClick = jest.fn();
        const secondClick = jest.fn();
        const map = createMap({ controls: [control('Show as table', { onClick: firstClick })] });
        const button = getButton('Show as table');

        map.setControls([
            control('Show as map', {
                onClick: secondClick,
                className: 'other',
                icon: '<svg id="new-icon"></svg>',
            }),
        ]);

        expect(getButton('Show as map')).toBe(button);
        expect(button.title).toBe('Show as map');
        expect(button.className).toBe('other');
        expect(button.querySelector('#new-icon')).not.toBeNull();
        expect(button.querySelectorAll('svg')).toHaveLength(1);
        button.click();
        expect(firstClick).not.toHaveBeenCalled();
        expect(secondClick).toHaveBeenCalledTimes(1);
    });

    test('removing controls removes their buttons', () => {
        const map = createMap({ controls: [control('A'), control('B')] });

        map.setControls([control('A')]);
        expect(cornerContent()).toEqual(['A', 'zoom', 'fullscreen']);

        map.setControls(undefined);
        expect(cornerContent()).toEqual(['zoom', 'fullscreen']);
        expect(container.querySelectorAll('button[aria-label]')).toHaveLength(0);
    });

    test('adding a control keeps it first', () => {
        const map = createMap();

        map.setControls([control('Show as table')]);

        expect(cornerContent()).toEqual(['Show as table', 'zoom', 'fullscreen']);
    });

    test('autoFocus focuses the button once, when it is mounted', () => {
        const map = createMap({ controls: [control('Show as table', { autoFocus: true })] });
        const button = getButton('Show as table');
        expect(document.activeElement).toBe(button);

        const elsewhere = document.createElement('input');
        document.body.appendChild(elsewhere);
        elsewhere.focus();
        map.setControlPosition('bottom-left');
        map.setControls([control('Show as table', { autoFocus: true }), control('Other')]);

        expect(document.activeElement).toBe(elsewhere);
        elsewhere.remove();
    });

    test('autoFocus does not take the focus from an element outside the map', () => {
        // The focus moved on while the map was loading
        const elsewhere = document.createElement('input');
        document.body.appendChild(elsewhere);
        elsewhere.focus();

        createMap({ controls: [control('Show as table', { autoFocus: true })] });

        expect(document.activeElement).toBe(elsewhere);
        elsewhere.remove();
    });

    test('autoFocus takes the focus from an element inside the map', () => {
        const inside = document.createElement('button');
        container.appendChild(inside);
        inside.focus();

        createMap({ controls: [control('Show as table', { autoFocus: true })] });

        expect(document.activeElement).toBe(getButton('Show as table'));
    });

    test('a button without autoFocus does not take the focus', () => {
        createMap({ controls: [control('Show as table')] });

        expect(document.activeElement).toBe(document.body);
    });

    test('a focused button keeps the focus when the controls are mounted again', () => {
        const map = createMap({ controls: [control('Show as table')] });
        const button = getButton('Show as table');
        button.focus();

        map.setControls([control('Show as table'), control('Other')]);
        map.setControlPosition('bottom-left');

        expect(document.activeElement).toBe(button);
    });

    test('host buttons stay on a map that is not interactive, zoom and fullscreen do not', () => {
        const map = createMap({ controls: [control('Show as table')] });

        map.toggleInteractivity('disable', {});
        expect(cornerContent()).toEqual(['Show as table']);

        map.toggleInteractivity('enable', {});
        expect(cornerContent()).toEqual(['Show as table', 'zoom', 'fullscreen']);
    });

    test('a modal popup hides every control, and they come back in order', () => {
        const map = createMap({ controls: [control('Show as table')] });
        // Private: the modal display is reached through a click on a feature, which needs WebGL.
        const { onPopupDisplayUpdate } = map as unknown as {
            onPopupDisplayUpdate: (oldDisplay: string | null, newDisplay: string | null) => void;
        };

        onPopupDisplayUpdate.call(map, null, 'modal');
        expect(cornerContent()).toEqual([]);

        onPopupDisplayUpdate.call(map, 'modal', null);
        expect(cornerContent()).toEqual(['Show as table', 'zoom', 'fullscreen']);
    });

    test('host buttons stay first when the fullscreen control is rebuilt for another container', () => {
        // The POI map always does this: it passes its wrapper once mounted.
        const map = createMap({ controls: [control('Show as table')] });

        map.setFullscreenContainer(document.createElement('div'));

        expect(cornerContent()).toEqual(['Show as table', 'zoom', 'fullscreen']);
    });

    test('without controls, zoom and fullscreen are unchanged', () => {
        createMap();

        expect(cornerContent()).toEqual(['zoom', 'fullscreen']);
    });
});
