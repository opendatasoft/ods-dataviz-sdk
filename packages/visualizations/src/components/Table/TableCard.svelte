<script lang="ts">
    import Pagination from 'components/Pagination/Pagination.svelte';
    import Card from 'components/utils/Card.svelte';
    import type { TableProps } from './types';
    import Table from './Table.svelte';
    import { locale, debugWarnings } from './store';

    // ensure exported type matches declared props
    type $$Props = TableProps;

    export let data: $$Props['data'];
    export let options: $$Props['options'];

    $: ({ value: records, loading: isLoading } = data);

    $: ({
        columns,
        rowProps,
        rowClassName,
        emptyValueLabel,
        title,
        subtitle,
        description,
        caption,
        links,
        linksLabel,
        unstyled,
        locale: localeOption,
        pagination,
        emptyStateLabel,
        extraButtonColumnLabel,
        debugWarnings: debugOption = false,
        stickyHeader = false,
        fillHeight = false,
        maxHeight,
        showRowNumbers = false,
        rowNumberLabel = 'Row number',
        showFieldTypeIcons = false,
    } = options);
    $: $locale = localeOption || navigator.language;
    $: $debugWarnings = debugOption;
    $: defaultLoadingRowsNumber = pagination ? pagination.recordsPerPage ?? 10 : 5;
    /* Records shown in the page range: the rows count, unless a cursor pagination sets its own
    (rows that are not records, e.g. a group expanded into several rows) */
    $: displayedRecords =
        pagination?.kind === 'cursor' && pagination.displayedRecords !== undefined
            ? pagination.displayedRecords
            : records?.length;
    $: rowOffset = pagination?.recordsPerPage
        ? (pagination.current - 1) * pagination.recordsPerPage
        : 0;
    $: loadingRowsNumber = isLoading ? defaultLoadingRowsNumber : null;
    /* Preserves paginations controls positioning
    min heigh of table + controls = max-height of row * (number of rows) + headers + pagination
    */
</script>

<Card {title} {subtitle} {links} {linksLabel} defaultStyle={!unstyled} fill={fillHeight}>
    <div class="table-container" class:fill={fillHeight}>
        <Table
            {columns}
            {loadingRowsNumber}
            {records}
            {description}
            {caption}
            {emptyStateLabel}
            {extraButtonColumnLabel}
            {rowProps}
            {rowClassName}
            {emptyValueLabel}
            {stickyHeader}
            {fillHeight}
            {maxHeight}
            {showRowNumbers}
            {rowNumberLabel}
            {showFieldTypeIcons}
            {rowOffset}
        />
        {#if pagination}
            <Pagination {...pagination} {displayedRecords} />
        {/if}
    </div>
</Card>

<style>
    :global(.ods-dataviz--default) .table-container {
        border: solid 1px var(--border-color);
        border-radius: var(--border-radius-6);
        margin-bottom: var(--spacing-100);
        overflow: hidden;
        background-color: var(--background-color);
        position: relative;
    }
    :global(.ods-dataviz--default) div {
        max-width: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
    }
    /* The focused scroll box gets its outline from this container, outside its border: drawn
       inside the scroll box, the sticky header covers its top edge, and outside, this container clips it. */
    :global(.ods-dataviz--default .table-container:has(.scrollbox:focus-visible)) {
        outline: 2px solid var(--links-button-focus-color, #0066cc);
        outline-offset: 1px;
    }
    :global(.ods-dataviz--default .table-container .scrollbox:focus-visible) {
        outline: none;
    }
    :global(.table-container .pagination) {
        border-top: solid 1px var(--border-color);
    }
    /* Sibling of pagination: take the leftover card height so the scrollbox
       (not the page) is the overflow. Same flex contract as Chart `figure.fill`. */
    .table-container.fill {
        flex: 1 1 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }
</style>
