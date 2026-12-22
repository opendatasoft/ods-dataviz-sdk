import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { KpiCardOptions } from '@opendatasoft/visualizations';
import { KpiCard } from 'src';

const links = [
    {
        href: 'https://data.opendatasoft.com/explore/dataset/arbresremarquablesparis2011%40public/table/',
        label: 'View dataset source',
    },
];

const options: KpiCardOptions = {
    title: 'Tokyo Olympic Budget 2021',
    imgSrc: 'My-fake-image-source',
    prefix: '$',
    links,
};

describe('KPI Default Story', () => {
    render(<KpiCard data={{ value: 42 }} options={options} />);

    it('renders without crashing', () => {
        const kpiHeading = screen.getByRole('heading', { name: /tokyo olympic budget 2021/i });
        expect(kpiHeading).toBeInTheDocument();
        const kpiImage = document.querySelector('img') as HTMLImageElement;
        expect(kpiImage.src).toContain('My-fake-image-source');
        const kpiPrefix = screen.getByText(/\$/i);
        expect(kpiPrefix).toBeInTheDocument();
        const kpiValue = screen.getByText(/42/i);
        expect(kpiValue).toBeInTheDocument();
    });

    it('has a link to its source and default label', async () => {
        render(<KpiCard data={{ value: 42 }} options={options} />);
        const linksButton = screen.getByRole('button', { name: 'Links' });
        await userEvent.click(linksButton);
        const sourceLink = screen.getByRole('menuitem');
        expect(sourceLink).toBeInTheDocument();
        expect(sourceLink).toHaveTextContent('View dataset source');
    });
});

test('KPI accepts custom link label', async () => {
    const customOptions = {
        ...options,
        links: [
            {
                ...links[0],
                label: 'Explore data',
            },
        ],
    };

    render(<KpiCard data={{ value: 42 }} options={customOptions} />);
    const linksButton = screen.getByRole('button', { name: 'Links' });
    await userEvent.click(linksButton);
    const sourceLink = screen.getByText('Explore data');
    expect(sourceLink).toBeInTheDocument();
});

test('Tooltip is displayed if it is different from data value', async () => {
    render(<KpiCard data={{ value: 42.897654 }} options={options} />);
    const kpiValue = screen.getByText(/43/i);
    const mouseenter = new MouseEvent('mouseenter', {
        bubbles: false,
        cancelable: false,
    });
    fireEvent(kpiValue, mouseenter);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent(/42.898/i);
});

test('Tooltip is not displayed if it is not different from data value', async () => {
    render(<KpiCard data={{ value: 43 }} options={options} />);
    const kpiValue = screen.getByText(/43/i);
    const mouseenter = new MouseEvent('mouseenter', {
        bubbles: false,
        cancelable: false,
    });
    fireEvent(kpiValue, mouseenter);
    const tooltip = screen.queryByRole('tooltip');
    expect(tooltip).toBe(null);
});

test('KPI passes linksLabel to the links menu', () => {
    render(
        <KpiCard data={{ value: 42 }} options={{ ...options, linksLabel: 'Options: Budget' }} />
    );
    expect(screen.getByRole('button', { name: 'Options: Budget' })).toBeInTheDocument();
});
