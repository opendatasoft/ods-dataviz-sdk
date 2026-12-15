import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import type { Pagination } from '@opendatasoft/visualizations';
import { Table } from '../../src';
import {
    CursorTemplate,
    GroupedCursorTemplate,
    PaginatedTemplate,
    PageSizeTemplate,
} from './PaginatedTemplates';
import { columns } from './options';

const meta: Meta<typeof Table> = {
    title: 'Table/Pagination',
    component: Table,
};
export default meta;

// Numbered pagination: the default pager, driven by a known total record count.
export const Numbered: StoryObj<typeof PaginatedTemplate> = {
    args: {
        current: 2,
        recordsPerPage: 5,
    },
    render: (args: Pagination) => <PaginatedTemplate {...args} />,
};

// Demoes the row-number column staying continuous across pages via `rowOffset`
// (page 2 starts at 6, not back at 1) instead of resetting every page.
export const NumberedWithRowNumbers: StoryObj<typeof PaginatedTemplate> = {
    args: {
        current: 2,
        recordsPerPage: 5,
        showRowNumbers: true,
    },
    render: (args: Pagination) => <PaginatedTemplate {...args} />,
};

// Two narrow columns keep the table under the pagination's 500px breakpoint while the
// card measures its height, so a wrapping card would leave an empty gap above the pagination.
export const FewColumns: StoryObj<typeof PaginatedTemplate> = {
    args: {
        current: 1,
        recordsPerPage: 5,
    },
    render: (args: Pagination) => (
        <PaginatedTemplate
            {...args}
            columns={columns.filter(({ key }) => key === 'price' || key === 'wordCount')}
        />
    ),
};

// Numbered pagination with a page-size selector.
export const PageSize: StoryObj<typeof PageSizeTemplate> = {
    args: {
        current: 1,
        recordsPerPage: 5,
    },
    render: (args: Pagination) => <PageSizeTemplate {...args} />,
};

// Groups the page buttons and page-size select flush right, leaving the records
// counter the rest of the width on the left — for hosts whose own fixed-position
// UI collides with the default centered layout.
export const GroupedControls: StoryObj<typeof PageSizeTemplate> = {
    args: {
        current: 1,
        recordsPerPage: 5,
        groupPageControls: true,
    },
    render: (args: Pagination) => <PageSizeTemplate {...args} />,
};

// Cursor pagination, first page: no total, no last-page jump. Shows `‹ [1] 2 … ›`.
export const Cursor: StoryObj<typeof CursorTemplate> = {
    name: 'Cursor (no total)',
    args: {
        current: 1,
        recordsPerPage: 5,
    },
    render: args => <CursorTemplate {...args} />,
};

// Cursor pagination, a middle page with both ellipses: `‹ … 2 [3] 4 … ›`.
export const CursorMidPage: StoryObj<typeof CursorTemplate> = {
    name: 'Cursor mid-page',
    args: {
        current: 3,
        recordsPerPage: 3,
    },
    render: args => <CursorTemplate {...args} />,
};

// Cursor pagination over groups expanded into several rows (Total + one row per city):
// `displayedRecords` makes the range count groups (`4-6`) rather than rows (`4-15`).
export const CursorGroupedRows: StoryObj<typeof GroupedCursorTemplate> = {
    name: 'Cursor with grouped rows (displayedRecords)',
    args: {
        current: 2,
        recordsPerPage: 3,
        withDisplayedRecords: true,
    },
    render: args => <GroupedCursorTemplate {...args} />,
};
