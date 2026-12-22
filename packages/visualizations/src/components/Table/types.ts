import type { Link, Async, DataFrame } from 'types';
// eslint-disable-next-line import/no-extraneous-dependencies
import type { Readable, Writable } from 'svelte/store';
import type {
    BooleanFormatProps,
    DateFormatProps,
    GeoFormatProps,
    TextFormatProps,
    NumberFormatProps,
    URLFormatProps,
    JsonFormatProps,
} from '../Format/types';
import type { Pagination } from '../Pagination/types';
import type { DATA_FORMAT, HOVER_COLUMN_KEY, ROW_NUMBER_COLUMN_KEY } from './constants';

export type GenericRecord = Record<string, unknown>; // avoid {} with no key from object;

type DataFormatKey = keyof typeof DATA_FORMAT;
export type DataFormat = typeof DATA_FORMAT[DataFormatKey];

export type TableData = DataFrame;

export const ColumnSort = {
    asc: 'ASC',
    desc: 'DESC',
} as const;
export type ColumnSortValues = typeof ColumnSort[keyof typeof ColumnSort];

export type BaseColumn = {
    key: string;
    title: string;
    /**
     * Whether the column is sorted ascending, descending or not.
     * The header also gets `aria-sort`, but on one column only as ARIA asks: the first sorted
     * column in display order, sticky columns first. With several sorted columns, put the
     * primary sort key first to have it announced.
     */
    sorted?: ColumnSortValues;
    sticky?: boolean;
    /**
     * Cells of this column are row headers: rendered as `<th scope="row">` and styled as such
     * (muted background, separator on the inline end). E.g. the grouping columns of an aggregated table.
     */
    rowHeader?: boolean;
    /**
     * Accessible name of the sort button, by sort state, e.g. `'Sort by Name'` for both. It replaces
     * the column title for assistive technologies, so it should contain it. Without it, the
     * button is named by the column title, and the sort state comes from `aria-sort`.
     */
    sortLabels?: {
        asc: string;
        desc: string;
    };
    onClick?: () => void;
};

export type ValueOrAccessor<T, R = GenericRecord> = T | ((r: R) => T);

export type FormatPropsTypeMap = {
    [DATA_FORMAT.boolean]: BooleanFormatProps;
    [DATA_FORMAT.date]: DateFormatProps;
    [DATA_FORMAT.geo]: GeoFormatProps;
    [DATA_FORMAT.shortText]: TextFormatProps;
    [DATA_FORMAT.longText]: TextFormatProps;
    [DATA_FORMAT.number]: NumberFormatProps;
    [DATA_FORMAT.url]: URLFormatProps;
    [DATA_FORMAT.json]: JsonFormatProps;
    [DATA_FORMAT.file]: URLFormatProps;
    [DATA_FORMAT.image]: URLFormatProps;
    [DATA_FORMAT.ipAddress]: TextFormatProps;
    [DATA_FORMAT.id]: TextFormatProps;
};

/** Columns have to be typed with the record type if using an accessor.
 * They can also be used without a record, nor accessor
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ColumnOfType<F extends DataFormat> = BaseColumn & {
    dataFormat: F;
    accessor?: (r: GenericRecord) => FormatPropsTypeMap[F]['value'];
    options?: ValueOrAccessor<Omit<FormatPropsTypeMap[F], 'value'>>;
};

export type BooleanColumn = ColumnOfType<typeof DATA_FORMAT.boolean>;
export type DateColumn = ColumnOfType<typeof DATA_FORMAT.date>;
export type GeoColumn = ColumnOfType<typeof DATA_FORMAT.geo>;
export type ShortTextColumn = ColumnOfType<typeof DATA_FORMAT.shortText>;
export type LongTextColumn = ColumnOfType<typeof DATA_FORMAT.longText>;
export type NumberColumn = ColumnOfType<typeof DATA_FORMAT.number>;
export type URLColumn = ColumnOfType<typeof DATA_FORMAT.url>;
export type JsonColumn = ColumnOfType<typeof DATA_FORMAT.json>;
export type FileColumn = ColumnOfType<typeof DATA_FORMAT.file>;
export type ImageColumn = ColumnOfType<typeof DATA_FORMAT.image>;
export type IpAddressColumn = ColumnOfType<typeof DATA_FORMAT.ipAddress>;
export type IdColumn = ColumnOfType<typeof DATA_FORMAT.id>;

export type Column =
    | BooleanColumn
    | DateColumn
    | GeoColumn
    | ShortTextColumn
    | LongTextColumn
    | NumberColumn
    | URLColumn
    | JsonColumn
    | FileColumn
    | ImageColumn
    | IpAddressColumn
    | IdColumn;

export type HoverEvent<T extends HTMLElement> = (MouseEvent | FocusEvent) & {
    currentTarget: EventTarget & T;
};

export type RowProps = {
    onClick?: (record?: GenericRecord, e?: HoverEvent<HTMLButtonElement>) => void;
    onMouseEnter?: (record?: GenericRecord, e?: HoverEvent<HTMLTableRowElement>) => void;
    onMouseLeave?: (record?: GenericRecord, e?: HoverEvent<HTMLTableRowElement>) => void;
    actionAriaLabel?: string;
};

export type TableOptions = {
    columns: Column[];
    rowProps?: RowProps;
    /** Returns a CSS class name applied to the row's `<tr>`, e.g. to emphasize total rows */
    rowClassName?: (record: GenericRecord) => string | undefined;
    /** Text displayed in cells whose value is null or undefined (e.g. '–'). Defaults to an empty cell. */
    emptyValueLabel?: string;
    title?: string;
    subtitle?: string;
    description?: string;
    /**
     * Rendered as the table's `<caption>`, visually hidden since the card title is already shown.
     * Also names the scroll container when the table overflows it: the container is then focusable,
     * and a `region` landmark only when a caption names it.
     */
    caption?: string;
    emptyStateLabel?: string;
    extraButtonColumnLabel?: string;
    links?: Link[];
    /** Accessible name of the links menu trigger and of the menu. Default is `'Links'`. */
    linksLabel?: string;
    /** To format date and number with the right locale. Default is from browser language */
    locale?: string;
    /**
     * Removes all the presentational styles.
     * Default is `false`.
     */
    unstyled?: boolean;
    pagination?: Pagination;
    debugWarnings?: boolean;
    /** Keeps the column header row visible while the table scrolls vertically. */
    stickyHeader?: boolean;
    /**
     * Fill the height the parent gives the table, and scroll the rows in the
     * leftover space (same host contract as Chart `aspectRatio: 'auto'`). Needs
     * an explicit height on the parent chain. `stickyHeader` has no effect
     * unless the scrollport is bounded, either through this, `maxHeight`, or
     * the surrounding layout.
     */
    fillHeight?: boolean;
    /**
     * Caps the table's scrollport with a CSS length (e.g. `'24rem'`), so the
     * rows scroll vertically past that height. Ignored when `fillHeight` is
     * set — a length cap on the rows plus a stretched card leaves a gap above
     * the pagination. For a host that already has a definite height, use
     * `fillHeight` instead of a percentage.
     */
    maxHeight?: string;
    /**
     * Show a sequential row number column on the left.
     * Default is `false`.
     */
    showRowNumbers?: boolean;
    /**
     * Accessible label for the row number column header.
     * Default is `'Row number'`.
     */
    rowNumberLabel?: string;
    /**
     * Show a field type icon next to each column header title.
     * Default is `false`.
     */
    showFieldTypeIcons?: boolean;
};

export type TableProps = {
    data: Async<TableData>;
    options: TableOptions;
};

export type ColumnKey = string | typeof HOVER_COLUMN_KEY | typeof ROW_NUMBER_COLUMN_KEY;
export type StickyStores = {
    stickyColumnsWidth: Writable<Map<ColumnKey, number>> & {
        updateColumn: (key: ColumnKey, width: number) => void;
        reset: () => void;
    };
    stickyColumnsOffset: Readable<Map<ColumnKey, number>>;
    lastStickyColumn: Readable<ColumnKey | undefined>;
    isHorizontallyScrolled: Writable<boolean>;
    isVerticallyScrolled: Writable<boolean>;
    stickyHeader: Writable<boolean>;
};
