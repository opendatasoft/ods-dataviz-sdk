import React, { useState } from 'react';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { Table } from 'src';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Column, DataFrame } from '@opendatasoft/visualizations';
import data from 'stories/Table/data';
import options from 'stories/Table/options';
import { usePaginatedData } from 'stories/Table/PaginatedTemplates';
/* This template will fail to catch a new page and returns previous  data: {
      value,
      loading: false,
  }, page and pageSize
simulating e.g. an API call fail.
The select should stay on it's previous value, not the clicked one.
*/
const PageSizeFail = () => {
    const { paginatedData, setPage, setPageSize } = usePaginatedData({
        current: 2,
        recordsPerPage: 5,
    });

    const stateFulOptions = {
        ...options,
        pagination: {
            current: 2,
            recordsPerPage: 5,
            totalRecords: data.length,
            onPageChange: () => setPage(2), //
            pageSizeSelect: {
                options: [
                    { label: '2 / pages', value: 2 },
                    { label: '5 / pages', value: 5 },
                    { label: '10 / pages', value: 10 },
                ],
                onChange: () => setPageSize(5), // stateful, defined in template
            },
        },
    };
    return <Table data={paginatedData} options={stateFulOptions} />;
};

test('Page size select stays on the correct component if page change fails', async () => {
    const user = userEvent.setup();
    render(<PageSizeFail />);

    expect(screen.getByRole('combobox')).toHaveValue('5');

    await user.selectOptions(screen.getByRole('combobox'), '10');
    expect(screen.getByRole('combobox')).toHaveValue('5');
});

/** This crashes storybook for some reason and only in some cases.
 * This test is mainly to provide an environment that is not storybook and
 * test locale reactivity;
 */
const LocaleSwitch = ({ locale }: { locale: string }) => {
    const { paginatedData } = usePaginatedData({
        current: 2,
        recordsPerPage: 5,
    });

    const stateFulOptions = {
        ...options,
        locale,
    };
    return <Table data={paginatedData} options={stateFulOptions} />;
};

test('Can update local reactively', async () => {
    const { rerender } = render(<LocaleSwitch locale="en" />);
    expect(await screen.findByText(/sunday/i)).toBeInTheDocument();

    rerender(<LocaleSwitch locale="de" />);
    expect(await screen.findByText(/sonntag/i)).toBeInTheDocument();

    rerender(<LocaleSwitch locale="it" />);
    expect(await screen.findByText(/sonntag/i)).toBeInTheDocument();
});

/** This crashes storybook for some reason and only in some cases.
 * This test is mainly to provide an environment that is not storybook and
 * test locale reactivity;
 */
const ValueToLabelSwitch = ({ valueToLabel = v => v }: { valueToLabel: (v: string) => string }) => {
    const stateFulOptions = {
        ...options,
        columns: options.columns.map((column: Column) => {
            if (column.dataFormat === 'short-text') {
                return { ...column, options: { ...column.options, valueToLabel } };
            }
            return column;
        }),
    };
    return <Table data={{ value: data }} options={stateFulOptions} />;
};

test('Can update column valueToLabel reactively', async () => {
    const { rerender } = render(<ValueToLabelSwitch valueToLabel={v => v} />);
    expect(await screen.findByText(/^GETTING STARTED WITH OPEN DATA$/i)).toBeInTheDocument();

    rerender(<ValueToLabelSwitch valueToLabel={v => `${v} update`} />);
    expect(await screen.findByText(/^GETTING STARTED WITH OPEN DATA update$/i)).toBeInTheDocument();

    rerender(<ValueToLabelSwitch valueToLabel={v => `${v} 📅`} />);
    expect(await screen.findByText(/^GETTING STARTED WITH OPEN DATA 📅$/i)).toBeInTheDocument();
});

// ── Cursor pagination ──────────────────────────────────────────────────────

const PAGE_SIZE = 3;

const CursorPaginatedTable = ({ initialPage }: { initialPage: number }) => {
    const [page, setPage] = useState(initialPage);

    // Sentinel fetch: request 2*pageSize+1 rows to derive pagesAhead in a single request.
    const startIndex = (page - 1) * PAGE_SIZE;
    const sliced = (data as unknown as unknown[]).slice(startIndex, startIndex + PAGE_SIZE * 2 + 1);
    const pagesAhead = Math.max(0, Math.floor((sliced.length - 1) / PAGE_SIZE));
    const visibleRows = sliced.slice(0, PAGE_SIZE);

    const tableData = { value: visibleRows as DataFrame, isLoading: false };

    return (
        <Table
            data={tableData}
            options={{
                ...options,
                pagination: {
                    kind: 'cursor',
                    current: page,
                    recordsPerPage: PAGE_SIZE,
                    pagesAhead,
                    onPageChange: setPage,
                    labels: { previousPage: 'Previous', nextPage: 'Next' },
                },
            }}
        />
    );
};

test('Cursor pagination: only prev/next arrows, no first/last buttons', () => {
    render(<CursorPaginatedTable initialPage={2} />);

    // ‹ and › arrows present
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeInTheDocument();

    // No first/last-page buttons (cursor mode: start/end unknown)
    expect(screen.queryByRole('button', { name: /first/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /last/i })).not.toBeInTheDocument();

    // Numbering shows X-Y range without a /total
    const boldNumbering = screen.getAllByText(/\d+-\d+/);
    expect(boldNumbering.length).toBeGreaterThan(0);
    boldNumbering.forEach(el => {
        expect(el.textContent).not.toMatch(/\//);
    });
});

test('Cursor pagination: [current+1] absent when no page ahead is known', () => {
    // When pagesAhead=0 the [current+1] page number button must not appear.
    // The ‹/› arrow state is handled by the Svelte disabled attribute (verified by
    // manual browser testing; jsdom / svelte-jester does not reflect boolean attrs).
    render(
        <Table
            data={{ value: data, isLoading: false }}
            options={{
                ...options,
                pagination: {
                    kind: 'cursor',
                    current: 3,
                    recordsPerPage: 5,
                    pagesAhead: 0,
                    onPageChange: () => {},
                    labels: { previousPage: 'Previous', nextPage: 'Next' },
                },
            }}
        />
    );

    expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '4' })).not.toBeInTheDocument();
});

test('Cursor pagination: right ellipsis present only when at least 2 pages ahead are known', async () => {
    const { rerender } = render(
        <Table
            data={{ value: data, isLoading: false }}
            options={{
                ...options,
                pagination: {
                    kind: 'cursor',
                    current: 2,
                    recordsPerPage: 5,
                    pagesAhead: 2,
                    onPageChange: () => {},
                },
            }}
        />
    );
    expect(screen.getByText('…')).toBeInTheDocument();

    rerender(
        <Table
            data={{ value: data, isLoading: false }}
            options={{
                ...options,
                pagination: {
                    kind: 'cursor',
                    current: 2,
                    recordsPerPage: 5,
                    pagesAhead: 1,
                    onPageChange: () => {},
                },
            }}
        />
    );
    // Svelte flushes prop updates asynchronously after the React re-render.
    await waitFor(() => {
        expect(screen.queryByText('…')).not.toBeInTheDocument();
    });
});

test('Cursor pagination: page navigation calls onPageChange', async () => {
    const user = userEvent.setup();
    const onPageChange = jest.fn();

    render(
        <Table
            data={{ value: data, isLoading: false }}
            options={{
                ...options,
                pagination: {
                    kind: 'cursor',
                    current: 2,
                    recordsPerPage: 5,
                    pagesAhead: 1,
                    onPageChange,
                    labels: { previousPage: 'Previous', nextPage: 'Next' },
                },
            }}
        />
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(onPageChange).toHaveBeenCalledWith(1);
});

test('Cursor pagination: X-Y range reflects the rows actually displayed on a partial page', () => {
    // Page 5 with 10 records per page but only 3 displayed rows: the range
    // must end at 43, not assume a full page (41-50).
    render(
        <Table
            data={{ value: data.slice(0, 3), isLoading: false }}
            options={{
                ...options,
                pagination: {
                    kind: 'cursor',
                    current: 5,
                    recordsPerPage: 10,
                    pagesAhead: 0,
                    onPageChange: () => {},
                },
            }}
        />
    );

    expect(screen.getByText('41-43')).toBeInTheDocument();
});

// Field type icons & tooltip formats

test('Field type icon respects showFieldTypeIcons on non-sortable columns', () => {
    render(
        <Table
            data={{ value: [{ title: 'a' }] }}
            options={{
                columns: [{ title: 'Title', key: 'title', dataFormat: 'short-text' }],
                showFieldTypeIcons: false,
            }}
        />
    );

    const header = screen.getByRole('columnheader', { name: 'Title' });
    expect(header.querySelector('svg')).not.toBeInTheDocument();
});

test.each(['file', 'image', 'ip-address', 'id'] as const)(
    'Tooltip-on-overflow is wired for the %s column type (kept in sync with CellContent truncation CSS)',
    dataFormat => {
        const { container } = render(
            <Table
                data={{ value: [{ v: 'some value' }] }}
                options={{ columns: [{ title: 'Col', key: 'v', dataFormat }] }}
            />
        );

        // tippy.js attaches the instance to the reference node synchronously on creation;
        // no need to simulate hover/overflow (jsdom has no real layout).
        const cellContent = container.querySelector('.cell-content') as
            | (HTMLElement & { _tippy?: unknown })
            | null;
        expect(cellContent?._tippy).toBeTruthy();
    }
);

test('Unmapped dataFormat falls back to the dedicated "unknown" icon, not the text icon', () => {
    // Column['dataFormat'] is a closed union; an unrecognized value can only reach
    // FieldTypeIcon from an untyped/JS consumer, hence the cast.
    const unknownColumn = {
        title: 'Mystery',
        key: 'v',
        dataFormat: 'mystery-format',
    } as unknown as Column;
    const textColumn: Column = { title: 'Text', key: 'v', dataFormat: 'short-text' };

    const { container: unknownContainer } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{ columns: [unknownColumn], showFieldTypeIcons: true }}
        />
    );
    const { container: textContainer } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{ columns: [textColumn], showFieldTypeIcons: true }}
        />
    );

    const unknownIcon = unknownContainer.querySelector('svg')?.innerHTML;
    const textIcon = textContainer.querySelector('svg')?.innerHTML;
    expect(unknownIcon).toBeTruthy();
    expect(unknownIcon).not.toEqual(textIcon);
});

test('Unmapped dataFormat still renders the raw value in the cell body', () => {
    const unknownColumn = {
        title: 'Mystery',
        key: 'v',
        dataFormat: 'mystery-format',
    } as unknown as Column;

    render(
        <Table data={{ value: [{ v: 'some raw value' }] }} options={{ columns: [unknownColumn] }} />
    );

    expect(screen.getByText('some raw value')).toBeInTheDocument();
});

test('Row-number sticky classes only apply once the table has scrolled horizontally', async () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                showRowNumbers: true,
            }}
        />
    );

    const scrollbox = container.querySelector('.scrollbox') as HTMLElement;
    const rowNumberHeader = container.querySelector('.row-number-header') as HTMLElement;

    // Structurally the only sticky column, so it's always "last sticky"; only the
    // scroll-dependent class should be missing before scrolling.
    expect(rowNumberHeader).toHaveClass('isLastSticky');
    expect(rowNumberHeader).not.toHaveClass('isHorizontallyScrolled');

    scrollbox.scrollLeft = 10;
    fireEvent.scroll(scrollbox);

    // Svelte flushes reactive class bindings on the next microtask, not synchronously.
    await waitFor(() => {
        expect(rowNumberHeader).toHaveClass('isHorizontallyScrolled');
    });
});

test('The action column renders before the row-number column, matching the design order', () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                showRowNumbers: true,
                rowProps: { onClick: () => {} },
            }}
        />
    );

    const headerCells = container.querySelectorAll('thead th');
    expect(headerCells[0]).toHaveClass('button-cell');
    expect(headerCells[1]).toHaveClass('row-number-header');

    const bodyCells = container.querySelectorAll('tbody tr:first-child td');
    expect(bodyCells[0]).toHaveClass('button-cell');
    expect(bodyCells[1]).toHaveClass('row-number-cell');
});

test('The loading skeleton keeps the action and row-number placeholders sticky, matching loaded rows', () => {
    const { container } = render(
        <Table
            data={{ value: [], loading: true }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                showRowNumbers: true,
                rowProps: { onClick: () => {} },
            }}
        />
    );

    const bodyCells = container.querySelectorAll('tbody tr:first-child td');
    expect(bodyCells[0]).toHaveClass('sticky');
    expect(bodyCells[1]).toHaveClass('sticky');

    // The row-number placeholder must offset by the action column's width, not sit at the
    // table's own left edge like the (now sticky) action placeholder does.
    const actionOffset = (bodyCells[0] as HTMLElement).style.getPropertyValue('--sticky-offset');
    const rowNumberOffset = (bodyCells[1] as HTMLElement).style.getPropertyValue('--sticky-offset');
    expect(rowNumberOffset).not.toEqual(actionOffset);
});

test('A sticky data column stays sticky in the loading skeleton', () => {
    const { container } = render(
        <Table
            data={{ value: [], loading: true }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text', sticky: true }],
            }}
        />
    );

    const loadingDataCell = container.querySelector('tbody tr:first-child td:last-child');
    expect(loadingDataCell).toHaveClass('sticky');
});

test('A CSS length maxHeight caps the scrollbox and leaves the card content-sized', () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                maxHeight: '16rem',
            }}
        />
    );

    const scrollbox = container.querySelector('.scrollbox') as HTMLElement;
    expect(scrollbox).toHaveStyle({ maxHeight: '16rem' });
    expect(scrollbox).not.toHaveClass('fill');
    expect(container.querySelector('.card')).not.toHaveClass('ods-dataviz--fill');
});

test('fillHeight fills the parent instead of applying a percentage cap', () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                fillHeight: true,
            }}
        />
    );

    const scrollbox = container.querySelector('.scrollbox') as HTMLElement;
    expect(scrollbox).toHaveClass('fill');
    expect(scrollbox.getAttribute('style') ?? '').not.toContain('max-height');
    expect(container.querySelector('.card')).toHaveClass('ods-dataviz--fill');
    expect(container.querySelector('.table-container')).toHaveClass('fill');
});

test('fillHeight wins over maxHeight so the length cap cannot leave a gap above pagination', () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                fillHeight: true,
                maxHeight: '16rem',
            }}
        />
    );

    const scrollbox = container.querySelector('.scrollbox') as HTMLElement;
    expect(scrollbox).toHaveClass('fill');
    expect(scrollbox.getAttribute('style') ?? '').not.toContain('max-height');
});

const URL_VALUE = 'https://example.com/article';
const PLAIN_TEXT_VALUE = 'just a plain sentence, not a link';

// Must match MAX_URL_LENGTH in packages/visualizations/src/components/Format/utils.ts
const MAX_URL_LENGTH = 2048;
const buildUrlOfLength = (length: number) => {
    const base = 'https://example.com/';
    return base + 'a'.repeat(length - base.length);
};

const buildTextColumnOptions = (dataFormat: 'short-text' | 'long-text') => ({
    columns: [{ title: 'Content', key: 'content', dataFormat }] as Column[],
});

test.each(['short-text', 'long-text'] as const)(
    '%s column renders a clickable link when the value is a URL',
    dataFormat => {
        render(
            <Table
                data={{ value: [{ content: URL_VALUE }] }}
                options={buildTextColumnOptions(dataFormat)}
            />
        );

        expect(screen.getByRole('link', { name: URL_VALUE })).toHaveAttribute('href', URL_VALUE);
    }
);

test.each(['short-text', 'long-text'] as const)(
    '%s column renders plain text when the value is not a URL',
    dataFormat => {
        render(
            <Table
                data={{ value: [{ content: PLAIN_TEXT_VALUE }] }}
                options={buildTextColumnOptions(dataFormat)}
            />
        );

        expect(screen.getByText(PLAIN_TEXT_VALUE)).toBeInTheDocument();
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    }
);

test('does not log a debug warning for non-url values on short-text/long-text columns', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    render(
        <Table
            data={{ value: [{ shortContent: PLAIN_TEXT_VALUE, longContent: PLAIN_TEXT_VALUE }] }}
            options={{
                columns: [
                    { title: 'Short', key: 'shortContent', dataFormat: 'short-text' },
                    { title: 'Long', key: 'longContent', dataFormat: 'long-text' },
                ] as Column[],
                debugWarnings: true,
            }}
        />
    );

    expect(warnSpy).not.toHaveBeenCalled();
    warnSpy.mockRestore();
});

test('url column still warns and does not render a link for an invalid value (unchanged behavior)', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    render(
        <Table
            data={{ value: [{ content: PLAIN_TEXT_VALUE }] }}
            options={{
                columns: [{ title: 'Content', key: 'content', dataFormat: 'url' }] as Column[],
                debugWarnings: true,
            }}
        />
    );

    expect(warnSpy).toHaveBeenCalled();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    warnSpy.mockRestore();
});

test.each(['url', 'file', 'image'] as const)(
    '%s column renders a link for a value exceeding MAX_URL_LENGTH, unlike text columns (no length cap pre-existing this SDK version)',
    dataFormat => {
        const urlOverLimit = buildUrlOfLength(MAX_URL_LENGTH + 1);

        render(
            <Table
                data={{ value: [{ content: urlOverLimit }] }}
                options={{
                    columns: [{ title: 'Content', key: 'content', dataFormat }] as Column[],
                }}
            />
        );

        expect(screen.getByRole('link', { name: urlOverLimit })).toHaveAttribute(
            'href',
            urlOverLimit
        );
    }
);

test('renders a link for a URL of exactly the max length', () => {
    const urlAtLimit = buildUrlOfLength(MAX_URL_LENGTH);

    render(
        <Table
            data={{ value: [{ content: urlAtLimit }] }}
            options={buildTextColumnOptions('long-text')}
        />
    );

    expect(screen.getByRole('link', { name: urlAtLimit })).toHaveAttribute('href', urlAtLimit);
});

test('does not render a link for a URL one char past the max length', () => {
    const urlOverLimit = buildUrlOfLength(MAX_URL_LENGTH + 1);

    render(
        <Table
            data={{ value: [{ content: urlOverLimit }] }}
            options={buildTextColumnOptions('long-text')}
        />
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText(urlOverLimit)).toBeInTheDocument();
});

test.each(['short-text', 'long-text'] as const)(
    '%s column with disableUrlDetection renders plain text even for a URL value',
    dataFormat => {
        render(
            <Table
                data={{ value: [{ content: URL_VALUE }] }}
                options={{
                    columns: [
                        {
                            title: 'Content',
                            key: 'content',
                            dataFormat,
                            options: { disableUrlDetection: true },
                        },
                    ] as Column[],
                }}
            />
        );

        expect(screen.getByText(URL_VALUE)).toBeInTheDocument();
        expect(screen.queryByRole('link')).not.toBeInTheDocument();
    }
);

test('groupPageControls: false (default) keeps the 3-column layout unchanged', () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                pagination: {
                    current: 1,
                    recordsPerPage: 10,
                    totalRecords: 100,
                    onPageChange: () => {},
                },
            }}
        />
    );

    expect(container.querySelector('.pagination')).not.toHaveClass('grouped-controls');
});

test('groupPageControls groups the pages and page-size controls flush right', () => {
    const { container } = render(
        <Table
            data={{ value: [{ v: 'a' }] }}
            options={{
                columns: [{ title: 'Col', key: 'v', dataFormat: 'short-text' }],
                pagination: {
                    current: 1,
                    recordsPerPage: 10,
                    totalRecords: 100,
                    onPageChange: () => {},
                    groupPageControls: true,
                },
            }}
        />
    );

    expect(container.querySelector('.pagination')).toHaveClass('grouped-controls');
});

test('rowClassName applies the returned class to the matching row', () => {
    const { container } = render(
        <Table
            data={{
                value: [
                    { label: 'A', amount: 1 },
                    { label: 'B', amount: 2 },
                    { label: 'Total', amount: 3, isTotal: true },
                ],
            }}
            options={{
                columns: [
                    { title: 'Label', key: 'label', dataFormat: 'short-text' },
                    { title: 'Amount', key: 'amount', dataFormat: 'number' },
                ],
                rowClassName: record => (record.isTotal ? 'total-row' : undefined),
            }}
        />
    );

    const rows = container.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(3);
    expect(rows[0]).not.toHaveClass('total-row');
    expect(rows[1]).not.toHaveClass('total-row');
    expect(rows[2]).toHaveClass('total-row');
    expect(container.querySelectorAll('tr.total-row')).toHaveLength(1);
});

describe('emptyValueLabel', () => {
    const emptyValueRecords = [
        { label: 'null', value: null },
        { label: 'undefined', value: undefined },
        { label: 'zero', value: 0 },
        { label: 'empty string', value: '' },
    ];
    const emptyValueColumns: Column[] = [
        { title: 'Label', key: 'label', dataFormat: 'short-text' },
        {
            title: 'Value',
            key: 'value',
            dataFormat: 'short-text',
            options: { disableUrlDetection: true },
        },
    ];
    const getValueCells = (container: HTMLElement) =>
        Array.from(container.querySelectorAll('tbody tr')).map(
            row => row.querySelectorAll('td')[1] as HTMLElement
        );

    test('is displayed for null and undefined values only', () => {
        const { container } = render(
            <Table
                data={{ value: emptyValueRecords }}
                options={{ columns: emptyValueColumns, emptyValueLabel: '–' }}
            />
        );

        const [nullCell, undefinedCell, zeroCell, emptyStringCell] = getValueCells(container);
        expect(nullCell).toHaveTextContent('–');
        expect(nullCell.querySelector('.table-data--empty')).toBeInTheDocument();
        expect(undefinedCell).toHaveTextContent('–');
        expect(undefinedCell.querySelector('.table-data--empty')).toBeInTheDocument();
        expect(zeroCell).toHaveTextContent('0');
        expect(zeroCell.querySelector('.table-data--empty')).not.toBeInTheDocument();
        // '' is a valid value (see isValidValue): rendered as-is, not replaced by the label
        expect(emptyStringCell).not.toHaveTextContent('–');
        expect(emptyStringCell.querySelector('.table-data--empty')).not.toBeInTheDocument();
    });

    test('leaves cells empty when not set', () => {
        const { container } = render(
            <Table data={{ value: emptyValueRecords }} options={{ columns: emptyValueColumns }} />
        );

        const [nullCell, undefinedCell] = getValueCells(container);
        expect(nullCell.querySelector('.cell-content')).toBeEmptyDOMElement();
        expect(undefinedCell.querySelector('.cell-content')).toBeEmptyDOMElement();
        expect(container.querySelector('.table-data--empty')).not.toBeInTheDocument();
    });
});

describe('rowHeader', () => {
    const rowHeaderColumns: Column[] = [
        { title: 'Category', key: 'category', dataFormat: 'short-text', rowHeader: true },
        { title: 'Count', key: 'count', dataFormat: 'number' },
    ];

    test('renders the cells of a row-header column as <th scope="row">', () => {
        const { container } = render(
            <Table
                data={{ value: [{ category: 'Food', count: 3 }] }}
                options={{ columns: rowHeaderColumns }}
            />
        );

        const [row] = Array.from(container.querySelectorAll('tbody tr'));
        const header = row.querySelector('th');
        expect(header).toHaveAttribute('scope', 'row');
        expect(header).toHaveClass('row-header-cell');
        expect(header).toHaveTextContent('Food');
        // The value column stays a regular cell
        expect(row.querySelectorAll('td')).toHaveLength(1);
        expect(row.querySelector('td')).toHaveTextContent('3');
    });

    test('marks the header of a row-header column', () => {
        const { container } = render(
            <Table
                data={{ value: [{ category: 'Food', count: 3 }] }}
                options={{ columns: rowHeaderColumns }}
            />
        );

        const headers = container.querySelectorAll('thead th');
        expect(headers[0]).toHaveClass('row-header-column');
        expect(headers[1]).not.toHaveClass('row-header-column');
        expect(headers[0]).toHaveAttribute('scope', 'col');
    });

    test('renders regular cells when no column is a row header', () => {
        const { container } = render(
            <Table
                data={{ value: [{ category: 'Food', count: 3 }] }}
                options={{
                    columns: rowHeaderColumns.map(({ rowHeader, ...column }) => column as Column),
                }}
            />
        );

        expect(container.querySelector('tbody th')).not.toBeInTheDocument();
        expect(container.querySelectorAll('tbody td')).toHaveLength(2);
    });
});

describe('cursor pagination displayedRecords', () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({ label: `row ${i}` }));
    const renderPage = (displayedRecords?: number) =>
        render(
            <Table
                data={{ value: rows }}
                options={{
                    columns: [{ title: 'Label', key: 'label', dataFormat: 'short-text' }],
                    pagination: {
                        kind: 'cursor',
                        current: 2,
                        recordsPerPage: 10,
                        pagesAhead: 1,
                        displayedRecords,
                        onPageChange: () => {},
                    },
                }}
            />
        );

    test('defaults the range to the displayed rows', () => {
        renderPage();
        expect(screen.getByText('11-40')).toBeInTheDocument();
    });

    test('uses displayedRecords when rows are not records', () => {
        renderPage(10);
        expect(screen.getByText('11-20')).toBeInTheDocument();
    });
});

// Accessibility of the table view

const a11yColumns: Column[] = [
    { title: 'Name', key: 'name', dataFormat: 'short-text', sorted: 'DESC', onClick: () => {} },
    { title: 'Count', key: 'count', dataFormat: 'number', sorted: 'ASC', onClick: () => {} },
    { title: 'City', key: 'city', dataFormat: 'short-text', onClick: () => {} },
];
const a11yData = { value: [{ name: 'a', count: 1, city: 'Paris' }] };

test('Table renders caption as the table name', () => {
    render(<Table data={a11yData} options={{ columns: a11yColumns, caption: 'Population' }} />);
    expect(screen.getByRole('table', { name: 'Population' })).toBeInTheDocument();
});

test('Table passes linksLabel to the links menu', () => {
    render(
        <Table
            data={a11yData}
            options={{
                columns: a11yColumns,
                links: [{ href: '', label: 'Source' }],
                linksLabel: 'Options: Population',
            }}
        />
    );
    expect(screen.getByRole('button', { name: 'Options: Population' })).toBeInTheDocument();
});

test('Table has no caption by default', () => {
    const { container } = render(<Table data={a11yData} options={{ columns: a11yColumns }} />);
    expect(container.querySelector('caption')).toBeNull();
});

test('Table sets aria-sort on the first sorted header only', () => {
    render(<Table data={a11yData} options={{ columns: a11yColumns }} />);
    const [name, count, city] = screen.getAllByRole('columnheader');
    expect(name).toHaveAttribute('aria-sort', 'descending');
    expect(count).not.toHaveAttribute('aria-sort');
    expect(city).not.toHaveAttribute('aria-sort');
});

test('Table sets aria-sort on the first sorted header in display order', () => {
    // Sticky columns are displayed first
    const columns: Column[] = [a11yColumns[0], { ...a11yColumns[1], sticky: true }, a11yColumns[2]];
    render(<Table data={a11yData} options={{ columns }} />);
    expect(screen.getByRole('columnheader', { name: 'Count' })).toHaveAttribute(
        'aria-sort',
        'ascending'
    );
    expect(screen.getByRole('columnheader', { name: 'Name' })).not.toHaveAttribute('aria-sort');
});

test('Sort button is named by the column title without sortLabels', () => {
    render(<Table data={a11yData} options={{ columns: a11yColumns }} />);
    expect(screen.getByRole('button', { name: 'Name' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeInTheDocument();
});

test('Sort button is named by sortLabels when given', () => {
    const columns: Column[] = [
        { ...a11yColumns[0], sortLabels: { asc: 'Sort by name', desc: 'Sort by name' } },
    ];
    render(<Table data={a11yData} options={{ columns }} />);
    expect(screen.getByRole('button', { name: 'Sort by name' })).toBeInTheDocument();
});

describe('Table scroll container', () => {
    /* Whether the box scrolls comes from the SDK stylesheet, which jsdom only sees once injected.
       jsdom cannot parse the whole sheet, so only the scroll box rules are taken from it. */
    let sdkStyles: HTMLStyleElement;
    beforeAll(() => {
        // Next to the bundle: resolving the .css itself hits Jest's style mock
        const bundle = require.resolve('@opendatasoft/visualizations');
        const css = readFileSync(join(dirname(bundle), 'index.css'), 'utf8');
        sdkStyles = document.createElement('style');
        sdkStyles.textContent = (css.match(/[^{}]*\.scrollbox[^{}]*\{[^}]*\}/g) ?? []).join('\n');
        document.head.appendChild(sdkStyles);
    });
    afterAll(() => sdkStyles.remove());

    const mockSize = (scrollWidth: number, clientWidth: number) => {
        jest.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(scrollWidth);
        jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(clientWidth);
    };
    const mockHeight = (scrollHeight: number, clientHeight: number) => {
        jest.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight);
        jest.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight);
    };

    afterEach(() => jest.restoreAllMocks());

    test('is a focusable region named by the caption when it overflows', async () => {
        mockSize(800, 300);
        render(<Table data={a11yData} options={{ columns: a11yColumns, caption: 'Population' }} />);
        const region = await screen.findByRole('region', { name: 'Population' });
        expect(region).toHaveAttribute('tabindex', '0');
        expect(region).toHaveClass('scrollbox');
    });

    test('is focusable without a region role when it overflows without caption', async () => {
        mockSize(800, 300);
        const { container } = render(<Table data={a11yData} options={{ columns: a11yColumns }} />);
        await waitFor(() =>
            expect(container.querySelector('.scrollbox')).toHaveAttribute('tabindex', '0')
        );
        expect(screen.queryByRole('region')).toBeNull();
    });

    test('is focusable when its rows overflow a maxHeight', async () => {
        mockHeight(800, 300);
        const { container } = render(
            <Table data={a11yData} options={{ columns: a11yColumns, maxHeight: '300px' }} />
        );
        await waitFor(() =>
            expect(container.querySelector('.scrollbox')).toHaveAttribute('tabindex', '0')
        );
    });

    test('is not focusable when unstyled, as it does not scroll', () => {
        mockSize(800, 300);
        const { container } = render(
            <Table data={a11yData} options={{ columns: a11yColumns, unstyled: true }} />
        );
        expect(container.querySelector('.scrollbox')).not.toHaveAttribute('tabindex');
    });

    test('is not focusable on a 1px rounding overflow', () => {
        mockSize(301, 300);
        const { container } = render(<Table data={a11yData} options={{ columns: a11yColumns }} />);
        expect(container.querySelector('.scrollbox')).not.toHaveAttribute('tabindex');
    });

    test('stops being focusable once it no longer overflows', async () => {
        const callbacks: (() => void)[] = [];
        const RealResizeObserver = global.ResizeObserver;
        global.ResizeObserver = jest.fn().mockImplementation((callback: () => void) => {
            callbacks.push(callback);
            return { observe: jest.fn(), unobserve: jest.fn(), disconnect: jest.fn() };
        });
        try {
            mockSize(800, 300);
            const { container } = render(
                <Table data={a11yData} options={{ columns: a11yColumns }} />
            );
            const scrollBox = container.querySelector('.scrollbox');
            await waitFor(() => expect(scrollBox).toHaveAttribute('tabindex', '0'));
            mockSize(300, 300);
            callbacks.forEach(callback => callback());
            await waitFor(() => expect(scrollBox).not.toHaveAttribute('tabindex'));
        } finally {
            global.ResizeObserver = RealResizeObserver;
        }
    });

    test('is neither focusable nor a region when it does not overflow', () => {
        mockSize(300, 300);
        const { container } = render(
            <Table data={a11yData} options={{ columns: a11yColumns, caption: 'Population' }} />
        );
        expect(container.querySelector('.scrollbox')).not.toHaveAttribute('tabindex');
        expect(screen.queryByRole('region')).toBeNull();
    });
});
