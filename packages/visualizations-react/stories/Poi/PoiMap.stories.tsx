import React, { useEffect, useState } from 'react';
import { BBox } from 'geojson';
import { CATEGORY_ITEM_VARIANT, POPUP_DISPLAY } from '@opendatasoft/visualizations';
import { Meta, StoryObj } from '@storybook/react';
import type {
    CategoryItem,
    Layer,
    PoiMapOptions,
    PopupDisplayTypes,
    PopupLayer,
    PoiMapProps,
} from '@opendatasoft/visualizations';

import { PoiMap } from 'src';
import { defaultLinks, timeout } from '../utils';

import sources from './sources';

const BASE_STYLE = 'https://demotiles.maplibre.org/style.json';

const citiesLayer: Layer = {
    id: 'layer-cities',
    source: 'cities',
    type: 'circle',
    color: 'black',
    borderColor: 'white',
    popup: {
        display: POPUP_DISPLAY.tooltip,
        getContent: async (_, properties) => {
            await timeout(500);
            const { key, description } = properties as Record<string, unknown>;
            return Promise.resolve(`<b>${key}</b><div>${description}<div>`);
        },
        getLoadingContent: () => 'Loading...',
    },
};

const battlesLayer: Layer = {
    id: 'layer-battles',
    source: 'battles',
    type: 'symbol',
    iconImageId: 'battle-icon',
    popup: {
        display: POPUP_DISPLAY.sidebar,
        getContent: async (_, properties) => {
            await timeout(500);
            const { name, date, description } = properties as {
                name: string;
                date: string;
                description: string;
            };
            return Promise.resolve(`<b>${name}</b><p>${description}<p/><small>${date}</small>`);
        },
        getLoadingContent: () => 'Loading...',
    },
};

const moselleLayer: Layer = {
    id: 'layer-moselle',
    source: 'moselle',
    type: 'fill',
    color: '#6E0F12',
    borderColor: 'white',
    opacity: 0.3,
    popup: {
        display: POPUP_DISPLAY.tooltip,
        getContent: async (_, properties) => {
            await timeout(500);
            const { name, region } = properties as Record<string, unknown>;
            return Promise.resolve(`<b>${name}</b><div>${region}<div>`);
        },
        getLoadingContent: () => 'Loading...',
    },
};

const maginotLayer: Layer = {
    id: 'layer-maginot',
    source: 'maginot',
    type: 'line',
    color: '#6E0F12',
    width: 2,
    opacity: 0.8,
    popup: {
        display: POPUP_DISPLAY.tooltip,
        getContent: async (_, properties) => {
            await timeout(500);
            const { name, description } = properties as Record<string, unknown>;
            return Promise.resolve(`<b>${name}</b><div>${description}<div>`);
        },
        getLoadingContent: () => 'Loading...',
    },
};

const riversLayer: Layer = {
    id: 'layer-rivers',
    source: 'rivers',
    type: 'line',
    color: '#0000FF',
    width: 1,
    opacity: 0.5,
    popup: {
        display: POPUP_DISPLAY.tooltip,
        getContent: async (_, properties) => {
            await timeout(500);
            const { name, description } = properties as Record<string, unknown>;
            return Promise.resolve(`<b>${name}</b><div>${description}<div>`);
        },
        getLoadingContent: () => 'Loading...',
    },
};

const layers = [citiesLayer, battlesLayer, moselleLayer, maginotLayer, riversLayer];

const citiesColorMatch = {
    key: 'key',
    colors: {
        Paris: 'blue',
        'Paris--duplicate': 'lightblue',
        Nantes: 'yellow',
        Bordeaux: 'purple',
        Marseille: 'lightblue',
    },
    borderColors: {
        Paris: 'white',
        'Paris--duplicate': 'white',
        Nantes: 'black',
        Bordeaux: 'white',
        Marseille: 'black',
    },
};

const battleImageMatch = {
    key: 'name',
    imageIds: { 'Battle of Verdun': 'battle-icon-red' },
};

const riversLayerWithMatch: Layer = {
    id: 'layer-rivers',
    source: 'riversLineString',
    type: 'line',
    color: '#0000FF',
    width: 1,
    opacity: 0.5,
    colorMatch: {
        key: 'name',
        colors: {
            Loire: '#1f77b4',
            Seine: '#2ca02c',
            Rhône: '#d62728',
        },
    },
    widthMatch: {
        key: 'name',
        values: {
            Loire: 2,
            Seine: 3,
            Rhône: 4,
        },
    },
    opacityMatch: {
        key: 'name',
        values: {
            Loire: 0.6,
            Seine: 0.8,
            Rhône: 0.5,
        },
    },
    popup: {
        display: POPUP_DISPLAY.tooltip,
        getContent: async (_, properties) => {
            await timeout(500);
            const { name, description } = properties as Record<string, unknown>;
            return Promise.resolve(`<b>${name}</b><div>${description}<div>`);
        },
        getLoadingContent: () => 'Loading...',
    },
};

const squareWithMatch: Layer = {
    id: 'layer-fr-squares-1',
    source: 'squares',
    type: 'fill',
    color: '#CCCCCC',
    borderColor: '#333333',
    opacity: 0.5,
    popup: {
        display: POPUP_DISPLAY.tooltip,
        getContent: async (_, properties) => {
            await timeout(500);
            const { region } = properties as Record<string, unknown>;
            return Promise.resolve(`<b>${region}</b>`);
        },
        getLoadingContent: () => 'Loading...',
    },
    colorMatch: {
        key: 'region',
        colors: {
            North: '#1f77b4',
            South: '#ff7f0e',
        },
    },
    opacityMatch: {
        key: 'region',
        values: {
            North: 0.25,
            South: 0.55,
        },
    },
};

const bbox: BBox = [-6.855469, 41.343825, 11.645508, 51.37178];

const legendCitiesItems: CategoryItem[] = [
    {
        label: 'Paris',
        color: citiesColorMatch.colors.Paris,
        borderColor: citiesColorMatch.borderColors.Paris,
        variant: CATEGORY_ITEM_VARIANT.Circle,
    },
    {
        label: 'Nantes',
        color: citiesColorMatch.colors.Nantes,
        borderColor: citiesColorMatch.borderColors.Nantes,
        variant: CATEGORY_ITEM_VARIANT.Circle,
    },
    {
        label: 'Bordeaux',
        color: citiesColorMatch.colors.Bordeaux,
        borderColor: citiesColorMatch.borderColors.Bordeaux,
        variant: CATEGORY_ITEM_VARIANT.Circle,
    },
    {
        label: 'Marseille',
        color: citiesColorMatch.colors.Marseille,
        borderColor: citiesColorMatch.borderColors.Marseille,
        variant: CATEGORY_ITEM_VARIANT.Circle,
    },
];

const legendbattleItems: CategoryItem[] = [
    {
        variant: CATEGORY_ITEM_VARIANT.Image,
        label: 'Battle of Verdun',
        src: '/Battle_icon_gladii_red.svg.png',
    },
    {
        variant: CATEGORY_ITEM_VARIANT.Image,
        label: 'Battle of the Somme',
        src: '/Big_battle_symbol.svg.png',
    },
];

const legendMoselleItems: CategoryItem[] = [
    {
        variant: CATEGORY_ITEM_VARIANT.Box,
        label: 'Moselle',
        color: '#6E0F12',
        borderColor: 'white',
    },
];

const legendMaginotItems: CategoryItem[] = [
    {
        variant: CATEGORY_ITEM_VARIANT.Line,
        label: 'Maginot Line',
        borderColor: maginotLayer.color,
    },
];

const legendRiversItems: CategoryItem[] = [
    {
        variant: CATEGORY_ITEM_VARIANT.Line,
        label: 'French rivers',
        borderColor: riversLayer.color,
    },
];
const legend = {
    type: 'category' as const,
    title: 'Legend',
    items: [
        ...legendCitiesItems,
        ...legendbattleItems,
        ...legendMoselleItems,
        ...legendMaginotItems,
        ...legendRiversItems,
    ],
    align: 'start' as const,
};

const images: PoiMapOptions['images'] = {
    'battle-icon': {
        id: 'battle-icon',
        url: '/Big_battle_symbol.svg.png',
    },
    'battle-icon-red': {
        id: 'battle-icon-red',
        url: '/Battle_icon_gladii_red.svg.png',
    },
};
const options: PoiMapOptions = {
    style: BASE_STYLE,
    bbox,
    title: 'Lorem Ipsum',
    subtitle: 'Dolor Sit Amet',
    description: 'More aria description',
    links: defaultLinks,
    images,
};

const meta: Meta<typeof PoiMap> = {
    title: 'Poi/PoiMap',
    component: PoiMap,
};

export default meta;

/**
 * STORY: No layer params
 */
export const PoiMapNoLayersParams: StoryObj<typeof PoiMap> = {
    args: {
        data: {},
        options,
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: No interactive
 */
export const PoiMapNonInteractive: StoryObj<typeof PoiMap> = {
    args: {
        data: { value: { layers, sources } },
        options: { ...options, interactive: false },
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: With match expression
 */
export const PoiMapMatchExpression: StoryObj<typeof PoiMap> = {
    args: {
        data: {
            value: {
                layers: [
                    { ...citiesLayer, colorMatch: citiesColorMatch },
                    { ...battlesLayer, iconImageMatch: battleImageMatch },
                    riversLayerWithMatch,
                    squareWithMatch,
                ],
                sources,
            },
        },
        options,
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: With legend on start align
 */
export const PoiMapLegendStart: StoryObj<typeof PoiMap> = {
    args: {
        data: {
            value: {
                layers: [
                    { ...citiesLayer, colorMatch: citiesColorMatch },
                    { ...battlesLayer, iconImageMatch: battleImageMatch },
                    moselleLayer,
                    maginotLayer,
                    riversLayer,
                ],
                sources,
            },
        },
        options: { ...options, legend },
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: With legend on center align
 */
export const PoiMapLegendCenter: StoryObj<typeof PoiMap> = {
    args: {
        data: {
            value: {
                layers: [
                    { ...citiesLayer, colorMatch: citiesColorMatch },
                    { ...battlesLayer, iconImageMatch: battleImageMatch },
                    moselleLayer,
                    maginotLayer,
                    riversLayer,
                ],
                sources,
            },
        },
        options: { ...options, legend: { ...legend, align: 'center' as const } },
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: with min and max zoom
 */
export const PoiMapMinMaxZooms: StoryObj<typeof PoiMap> = {
    args: {
        data: {
            value: {
                layers: [
                    { ...citiesLayer, colorMatch: citiesColorMatch },
                    { ...battlesLayer, iconImageMatch: battleImageMatch },
                    moselleLayer,
                    maginotLayer,
                    riversLayer,
                ],
                sources,
            },
        },
        options: {
            ...options,
            legend,
            minZoom: 3,
            maxZoom: 5,
        },
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: cooperative gestures with custom (French) labels via the `locale` option.
 * The help text shown when the user tries to zoom/pan is overridden through MapLibre's
 * localization table keys.
 */
export const PoiMapCooperativeGesturesFrenchLocale: StoryObj<typeof PoiMap> = {
    args: {
        data: {
            value: {
                layers: [
                    { ...citiesLayer, colorMatch: citiesColorMatch },
                    { ...battlesLayer, iconImageMatch: battleImageMatch },
                    moselleLayer,
                    maginotLayer,
                    riversLayer,
                ],
                sources,
            },
        },
        options: {
            ...options,
            legend,
            cooperativeGestures: true,
            locale: {
                'CooperativeGesturesHandler.WindowsHelpText':
                    'Utilisez Ctrl + molette pour zoomer sur la carte',
                'CooperativeGesturesHandler.MacHelpText':
                    'Utilisez ⌘ + molette pour zoomer sur la carte',
                'CooperativeGesturesHandler.MobileHelpText':
                    'Utilisez deux doigts pour déplacer la carte',
            },
        },
    },
    render: (args: PoiMapProps) => (
        <div
            style={{
                width: '50%',
                minHeight: '100px',
                minWidth: '100px',
                margin: 'auto',
                border: '1px solid black',
            }}
        >
            <PoiMap {...args} />
        </div>
    ),
};

/**
 * STORY: with cooperative gestures
 */
export const StudioResponsiveUsage: StoryObj<typeof PoiMap> = {
    parameters: {
        chromatic: { disableSnapshot: true },
    },
    render: () => {
        const [props, setProps] = useState({
            data: {
                value: {
                    layers,
                    sources,
                },
            },
            options: {
                ...options,
                legend,
            },
        });

        useEffect(() => {
            const onResize = () => {
                const popupDisplay: PopupDisplayTypes =
                    window.innerWidth > 600 ? POPUP_DISPLAY.sidebar : POPUP_DISPLAY.modal;
                setProps({
                    ...props,
                    data: {
                        value: {
                            layers: [
                                {
                                    ...citiesLayer,
                                    popup: {
                                        ...(citiesLayer.popup as PopupLayer),
                                        display: popupDisplay,
                                    },
                                },
                                {
                                    ...battlesLayer,
                                    popup: {
                                        ...(battlesLayer.popup as PopupLayer),
                                        display: popupDisplay,
                                    },
                                },
                            ],
                            sources,
                        },
                    },
                });
            };

            window.addEventListener('resize', onResize); // Update the width on resize

            return () => window.removeEventListener('resize', onResize);
        });

        return (
            <>
                <h2>
                    Change the size of the preview (between mobile and tablet) to see popup changes
                    its display to modal{' '}
                </h2>
                <PoiMap {...props} />
            </>
        );
    },
};

const legendOverlayLayers = [
    { ...citiesLayer, colorMatch: citiesColorMatch },
    { ...battlesLayer, iconImageMatch: battleImageMatch },
    moselleLayer,
    maginotLayer,
    riversLayer,
];

const renderInBox = (args: PoiMapProps) => (
    <div
        style={{
            width: '50%',
            minHeight: '100px',
            minWidth: '100px',
            margin: 'auto',
            border: '1px solid black',
        }}
    >
        <PoiMap {...args} />
    </div>
);

/**
 * STORY: legend as a floating overlay in the top-left corner (sc-61879).
 * Positioning is logical, so in an RTL layout it mirrors to the top-right corner.
 * The fullscreen control expands the map wrapper, so the legend stays visible
 * in fullscreen too.
 */
export const PoiMapLegendTopLeft: StoryObj<typeof PoiMap> = {
    args: {
        data: { value: { layers: legendOverlayLayers, sources } },
        options: { ...options, legend: { ...legend, position: 'top-left' as const } },
    },
    render: renderInBox,
};

const TABLE_ICON =
    '<svg viewBox="0 0 16 16" width="16" height="16"><path fill="currentColor" d="M1 2h14v12H1zm1.5 1.5v2.5h11V3.5zm0 4v2.5h5V7.5zm6.5 0v2.5h4.5V7.5zm-6.5 4v1h5v-1zm6.5 0v1h4.5v-1z"/></svg>';

/* Stands in for the host's own button style: the SDK gives the button none. */
const HOST_BUTTON_STYLE = `
.story-host-button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    padding: 0;
    border: 1px solid #ccc;
    border-radius: 6px;
    background: #fff;
    color: #142e7b;
    cursor: pointer;
}
.story-host-button:hover {
    background: #eef1f9;
}
.story-host-button:focus-visible {
    outline: 2px solid #0066cc;
    outline-offset: 1px;
}
`;

const CONTROL_POSITIONS = ['top-right', 'top-left', 'bottom-right', 'bottom-left'] as const;

const HostControlsDemo = ({ data, options: baseOptions }: PoiMapProps) => {
    const [isTableShown, setIsTableShown] = useState(false);
    const [interactive, setInteractive] = useState(true);
    // Only for the first render: once the map is ready, a rebuilt map must not take the focus again
    const [autoFocus, setAutoFocus] = useState(true);
    const [controlPosition, setControlPosition] =
        useState<typeof CONTROL_POSITIONS[number]>('top-right');
    const label = isTableShown ? 'Show as map' : 'Show as table';
    return (
        <div style={{ width: '50%', minWidth: '100px', margin: 'auto' }}>
            <style>{HOST_BUTTON_STYLE}</style>
            <p>
                <label htmlFor="story-interactive">
                    <input
                        id="story-interactive"
                        type="checkbox"
                        checked={interactive}
                        onChange={() => setInteractive(!interactive)}
                    />{' '}
                    Interactive
                </label>{' '}
                <label htmlFor="story-control-position">
                    Controls corner{' '}
                    <select
                        id="story-control-position"
                        value={controlPosition}
                        onChange={e => setControlPosition(e.target.value as typeof controlPosition)}
                    >
                        {CONTROL_POSITIONS.map(position => (
                            <option key={position}>{position}</option>
                        ))}
                    </select>
                </label>{' '}
                Last click: {isTableShown ? 'table' : 'map'}
            </p>
            <div style={{ border: '1px solid black' }}>
                <PoiMap
                    data={data}
                    options={{
                        ...baseOptions,
                        interactive,
                        controlPosition,
                        onMapReady: () => setAutoFocus(false),
                        controls: [
                            {
                                label,
                                icon: TABLE_ICON,
                                className: 'story-host-button',
                                onClick: () => setIsTableShown(!isTableShown),
                                autoFocus,
                            },
                        ],
                    }}
                />
            </div>
        </div>
    );
};

/**
 * STORY: a button of the host in the controls corner (`controls`), for a map without links menu.
 * It comes first, before zoom and fullscreen, stays on a map that is not interactive, and takes the
 * focus once the map has loaded (`autoFocus`, unset in `onMapReady`). The story styles the button:
 * the SDK does not.
 * Its label switches on click, to show that the button is updated in place.
 */
export const PoiMapHostControls: StoryObj<typeof PoiMap> = {
    args: {
        data: { value: { layers, sources } },
        options: { ...options, links: undefined },
    },
    render: (args: PoiMapProps) => <HostControlsDemo {...args} />,
};
