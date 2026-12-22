import type {
    CircleLayerSpecification,
    ControlPosition,
    FillLayerSpecification,
    GeoJSONFeature,
    LngLatLike,
    Map as MaplibreMap,
    MapOptions,
    MapGeoJSONFeature,
    RequestTransformFunction,
    StyleImageMetadata,
    StyleSpecification,
    SymbolLayerSpecification,
    LineLayerSpecification,
} from 'maplibre-gl';
import type { BBox, GeoJsonProperties } from 'geojson';
import type { Color } from 'types';

import type { POPUP_DISPLAY } from './constants';

export type WebGlMapData = Partial<{
    sources: StyleSpecification['sources'];
    layers: Layer[];
}>;

export type FeatureClickHandler = (f: MapGeoJSONFeature[]) => void;
export type OnFeatureClick = {
    callback: FeatureClickHandler;
    layers: string[];
};
export interface WebGlMapOptions {
    /*
     * To render a basemap. Could be:
     * - A MapLibre style URL; See https://maplibre.org/maplibre-gl-js/docs/API/types/maplibregl.MapOptions.
     * - Or an object with a 'sources' and a 'layers' keys. Useful when using a Raster or WMS basemap.
     */
    style?: string | WebGlMapStyleOption;
    /**
     * A callback run before the Map makes a request for an external URL.
     * The callback can be used to modify the url, set headers, or set the credentials property for cross-origin requests.
     * Expected to return an object with a url property and optionally headers and credentials properties.
     *
     * Especially useful for mapbox://
     */
    transformRequest?: RequestTransformFunction;
    /**
     * Maximum boundaries of the map, outside of which the user cannot zoom/move
     * Also set the position of the map when rendering.
     */
    bbox?: BBox;
    center?: LngLatLike;
    zoom?: number;
    minZoom?: number;
    maxZoom?: number;
    /**
     * Aspect ratio used to draw the map. The map takes the width available to it and derives its
     * height from that ratio. `'auto'` instead makes it fill the height its parent gives it, for a
     * host that sizes the map itself, same contract as the chart's `aspectRatio`.
     */
    aspectRatio?: number | 'auto';
    /**
     * Corner the controls sit in: the host `controls`, zoom and fullscreen. Defaults to `top-right`.
     *
     * MapLibre corners are physical, so a host that overlays something in a corner of its own passes
     * the opposite one, and mirrors that choice itself in right-to-left reading order.
     */
    controlPosition?: ControlPosition;
    /**
     * Buttons of the host, rendered first in the controls corner, before zoom and fullscreen (e.g. a
     * "Show as table" switch on a map without links menu). Unlike zoom and fullscreen, they stay on a
     * map that is not interactive; like them, they are hidden while a modal popup covers the corner.
     *
     * Each button is matched by its index: changing an entry updates its button in place.
     */
    controls?: MapControl[];
    // Is the map interactive for the user (zoom, move, tooltips...)
    interactive?: boolean;
    cooperativeGestures?: boolean;
    /**
     * A patch applied to MapLibre's default localization table for UI strings (control tooltips,
     * cooperative-gesture help text, etc.). Maps namespaced string IDs to translated strings, e.g.
     * `{ 'CooperativeGesturesHandler.MobileHelpText': 'Utilisez deux doigts pour déplacer la carte' }`.
     * May patch a subset of strings. See https://maplibre.org/maplibre-gl-js/docs/examples/locale-switching/
     * Reference: https://github.com/maplibre/maplibre-gl-js/blob/main/src/ui/default_locale.ts
     */
    locale?: MapOptions['locale'];
    /** If true, the map's canvas can be exported to an image using toDataURL. This is false by default as a performance optimization. */
    preserveDrawingBuffer?: boolean;
    /** Images to load by the Map. keys are image ids  */
    images?: Images;
    /** An additional callback to be triggered when clicking a feature */
    onFeatureClick?: OnFeatureClick;
    /** A callback called with the MapLibre map instance once the map has loaded and is ready */
    onMapReady?: (map: MaplibreMap) => void;
    /**
     * Element the fullscreen control expands instead of the bare map container, so sibling
     * overlays (e.g. the POI map corner legend) stay visible in fullscreen.
     */
    fullscreenContainer?: HTMLElement;
}

/** A host button in the map controls corner. See `WebGlMapOptions.controls`. */
export type MapControl = {
    /** Accessible name and tooltip (`title`) of the button. */
    label: string;
    /** Raw SVG markup, inserted as is and hidden from assistive technologies. */
    icon: string;
    onClick: () => void;
    /**
     * Set on the `<button>`, which gets no style from the SDK: the host styles it entirely
     * (size, background, border, color, hover).
     */
    className?: string;
    /**
     * Focuses the button once, when it is first added to the map, that is once the map has loaded.
     * Only if the focus is still on the page body or inside the map by then: it is never taken from
     * another element. The page may scroll to the button.
     *
     * "Once" is per map: a map rebuilt (e.g. on a `style` change) focuses it again. Set it only on
     * the render that should move the focus, and unset it afterwards (e.g. in `onMapReady`).
     */
    autoFocus?: boolean;
};

export type WebGlMapStyleOption = Partial<Pick<StyleSpecification, 'sources' | 'layers'>>;

// Supported layers
export type LayerSpecification =
    | CircleLayerSpecification
    | SymbolLayerSpecification
    | FillLayerSpecification
    | LineLayerSpecification;

type BaseLayer = {
    id: string;
    source: string;
    sourceLayer?: string;
    /**
     * A feature for which a popup is defined will update the cursor style in pointer mode
     */
    popup?: PopupLayer;
};

/** Color-category match (with optional border colors) */
export type CategoricalColorMatch = {
    key: string;
    colors: Record<string, Color>;
    borderColors?: Record<string, Color>;
};

/** Numeric-category match (width, opacity) */
export type CategoricalNumberMatch = {
    key: string;
    values: Record<string, number>;
};

/**
 * Base on Maplibre layers https://maplibre.org/maplibre-style-spec/layers/
 * Use only part of the configuration to build layers with consistent styles.
 */
export type CircleLayer = BaseLayer & {
    type: CircleLayerSpecification['type'];
    color: Color;
    borderColor?: Color;
    circleRadius?: number;
    circleStrokeWidth?: number;
    /**
     * Set a marker color based on a value.
     * If no match, default color comes from `color`
     */
    colorMatch?: CategoricalColorMatch;
};

export type SymbolLayer = BaseLayer & {
    type: SymbolLayerSpecification['type'];
    /** id of the image to use as icon-image */
    iconImageId: string;
    /**
     * Set a icon image based on a value.
     * If no match, default icon image comes from `iconImageId`
     */
    iconImageMatch?: {
        key: string;
        /** Keys must match from the options.images keys  */
        imageIds: Record<string, string>;
    };
};

export type FillLayer = BaseLayer & {
    type: FillLayerSpecification['type'];
    color: Color;
    borderColor?: Color;
    opacity?: number;
    colorMatch?: CategoricalColorMatch;
    opacityMatch?: CategoricalNumberMatch; // values are 0..1
};

export type LineLayer = BaseLayer & {
    type: LineLayerSpecification['type'];
    color: Color;
    width?: number;
    opacity?: number;
    colorMatch?: CategoricalColorMatch;
    widthMatch?: CategoricalNumberMatch;
    opacityMatch?: CategoricalNumberMatch;
};

export type Layer = CircleLayer | SymbolLayer | FillLayer | LineLayer;

export type GeoPoint = {
    lat: number;
    lon: number;
};

export type PopupLayer = {
    /**
     * Control where to display the popup
     * - `sidebar`: As a side element (on the left)
     * - `tooltip`: Above the feature that has been clicked
     * - `modal`: As a modal (takes all width)
     */
    display: PopupDisplayTypes;
    getContent: (id?: GeoJSONFeature['id'], properties?: GeoJsonProperties) => Promise<string>;
    getLoadingContent: () => string;
};

export type PopupDisplayTypes = keyof typeof POPUP_DISPLAY;

/** A configuration map for popups where keys are layer ids and values are PopupLayer object. */
export type PopupConfigurationByLayers = { [key: string]: PopupLayer };

export type CenterZoomOptions = { zoom?: number; center?: LngLatLike };

export type Images = Record<
    string,
    { id: string; url: string; options?: Partial<StyleImageMetadata> }
>;

export type WebGlMapProps = {
    data: WebGlMapData;
    options: WebGlMapOptions;
};

export type SupportedGeometry =
    | GeoJSON.Point
    | GeoJSON.MultiPoint
    | GeoJSON.LineString
    | GeoJSON.MultiLineString
    | GeoJSON.Polygon
    | GeoJSON.MultiPolygon;
