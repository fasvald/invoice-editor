/**
 * NOTE: Column config and filter config are intentionally separate
 *
 * Why not auto-generate filters from columns?
 * - Not all columns need filters (e.g., "Actions", computed fields)
 * - Filter logic differs from display (e.g., Date needs from/to, Total needs min/max)
 * - Some filters target nested data (invoice_lines.product_id) not shown in columns
 * - Filter field names don't always match column IDs (customer name vs customer_id)
 * - Different data types need different filter UIs (dropdown vs date picker vs range)
 *
 * Keeping them separate provides flexibility despite slight duplication.
 *
 * IF SCALING IS NEEDED: This could be refactored to a config-based approach where each
 * field has metadata like: { id, label, type, inputType, filterOperator, showInTable,
 * showInFilter }. This would allow automatic generation of both columns and filters from
 * a single source of truth. Consider this refactor if we exceed ~20 fields or need
 * dynamic field configuration.
 *
 * If needed I can explain how should it be work (my personal achievements is to create a semantic
 * correct form with over 40 dynamic elements that browser treats as a "native control" so it has
 * accessibility, validation attributes like min max required, etc.)
 *
 * Component that assembles an array of API-ready filter objects.
 *
 * Potential improvement - make the filter url based as well
 */

import { memo, useCallback, useState, type JSX } from "react";

import { Button, Modal, Form, Row, Col } from "react-bootstrap";

import type { Customer, Product } from "@/api/index.ts";
import { FilterIcon } from "@/assets/icons/FilterIcon.tsx";
import { CustomerAutocomplete, ProductAutocomplete } from "@/components/index.ts";

import {
  buildFilterArray,
  defaultFilterState,
  type FilterItem,
  type FilterState,
} from "./buildFilterArray.ts";
import { AutocompleteField, BooleanSelectField, RangeInput } from "../forms/controls/index.ts";

interface FilterProps {
  onApplyFilters: (filters: FilterItem[]) => void;
  onClearFilters?: () => void;
}

function FilterBase({ onApplyFilters, onClearFilters }: FilterProps): JSX.Element {
  const [showFilter, setShowFilter] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilterState);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [product, setProduct] = useState<Product | null>(null);

  const updateFilter = (field: keyof FilterState, value: string): void => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApply = useCallback(() => {
    const filterArray = buildFilterArray(customer, product, filters);
    onApplyFilters(filterArray);
    setShowFilter(false);
  }, [customer, product, filters, onApplyFilters]);

  const handleClear = useCallback(() => {
    setFilters(defaultFilterState);
    setCustomer(null);
    setProduct(null);
    onClearFilters?.();
  }, [onClearFilters]);

  return (
    <>
      <Button
        variant="primary"
        className="d-flex align-items-center gap-2"
        onClick={() => setShowFilter(true)}
      >
        <FilterIcon />
        Filter
      </Button>
      <Modal show={showFilter} size="lg" centered onHide={() => setShowFilter(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Filter Invoices</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <AutocompleteField
              label="Customer"
              value={customer}
              component={CustomerAutocomplete}
              onChange={setCustomer}
            />
            <AutocompleteField
              label="Products"
              value={product}
              component={ProductAutocomplete}
              onChange={setProduct}
            />
            <Row>
              <Col md={6}>
                <BooleanSelectField
                  label="Finalized"
                  value={filters.finalized}
                  onChange={(value) => updateFilter("finalized", value)}
                />
              </Col>
              <Col md={6}>
                <BooleanSelectField
                  label="Paid"
                  value={filters.paid}
                  onChange={(value) => updateFilter("paid", value)}
                />
              </Col>
            </Row>
            <RangeInput
              label="Date"
              type="date"
              fromValue={filters.dateFrom}
              toValue={filters.dateTo}
              onFromChange={(v) => updateFilter("dateFrom", v)}
              onToChange={(v) => updateFilter("dateTo", v)}
            />
            <RangeInput
              label="Deadline"
              type="date"
              fromValue={filters.deadlineFrom}
              toValue={filters.deadlineTo}
              onFromChange={(v) => updateFilter("deadlineFrom", v)}
              onToChange={(v) => updateFilter("deadlineTo", v)}
            />
            <RangeInput
              label="Total"
              type="number"
              fromValue={filters.minTotal}
              toValue={filters.maxTotal}
              fromLabel="Min"
              toLabel="Max"
              onFromChange={(v) => updateFilter("minTotal", v)}
              onToChange={(v) => updateFilter("maxTotal", v)}
            />
            <RangeInput
              label="Tax"
              type="number"
              fromValue={filters.minTax}
              toValue={filters.maxTax}
              fromLabel="Min"
              toLabel="Max"
              onFromChange={(v) => updateFilter("minTax", v)}
              onToChange={(v) => updateFilter("maxTax", v)}
            />
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClear}>
            Clear All
          </Button>
          <Button variant="primary" onClick={handleApply}>
            Apply Filters
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}

export const Filter = memo(FilterBase);
