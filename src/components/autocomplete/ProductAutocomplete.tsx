/**
 * Architectural decision for future:
 * Refactor the component to allow passing any value together with a callback.
 * The component should no longer depend on a fixed object structure, enabling more
 * flexible usage and avoiding duplicated logic.
 */

import { useCallback, type JSX } from "react";

import { AsyncPaginate, type LoadOptions } from "react-select-async-paginate";

import type { Product } from "@/api/index.ts";
import { useApi } from "@/api/index.ts";

import type { GroupBase } from "react-select";

interface ProductAutocompleteProps {
  value: Product | null;
  inputId?: string;
  disabled?: boolean;
  required?: boolean;
  onChange: (product: Product | null) => void;
}

const getProductLabel = (product: Product): string => product.label;

const getProductValue = (product: Product): string => product.id.toString();

const defaultAdditional = { page: 1 };

export function ProductAutocomplete({
  value,
  inputId,
  disabled,
  required,
  onChange,
}: ProductAutocompleteProps): JSX.Element {
  const api = useApi();

  const loadOptions: LoadOptions<Product, GroupBase<Product>, { page: number }> = useCallback(
    async (search, _loadedOptions, additional) => {
      const page = additional?.page ?? 1;
      const { data } = await api.getSearchProducts({
        query: search,
        per_page: 10,
        page,
      });

      return {
        options: data.products,
        hasMore: data.pagination.page < data.pagination.total_pages,
        additional: {
          page: page + 1,
        },
      };
    },
    [api]
  );

  // One potential improvement is to support filtering by invoice lines directly via a filter query in the GET request for invoices.
  // There might be a way to achieve this using the approach described in the official documentation:
  // https://pennylane.readme.io/docs/setting-up-filters (I can't just push [{"field": "product_id", "operator": "eq", "value": "54"}] to a filter query)
  // UPD. Seems like this - [{"field": "invoice_lines.product_id", "operator": "in", "value": [54]}] is working, but it's not super obvious
  return (
    // One of the improvements - to be able to choose multiple customers, so we could use
    // this feature - https://pennylane.readme.io/docs/setting-up-filters#example-2--filter-the-invoices-per-multiple-customer-id
    // Fixed the UX of the component by enabling some of the crucial props for react-select, that leads to bugs (e.g. highlight of everything)
    // P.S. By default (and on purpose) react-select is not "feels like input of edit" so you need to work like a select (dropdown)
    <AsyncPaginate
      inputId={inputId}
      placeholder="Search a product"
      additional={defaultAdditional}
      value={value}
      isClearable
      backspaceRemovesValue
      debounceTimeout={300}
      openMenuOnFocus
      isDisabled={disabled}
      required={required}
      onChange={onChange}
      loadOptions={loadOptions}
      getOptionLabel={getProductLabel}
      // React-select uses object reference equality by default
      // Every option object is "different" even if it's the same customer
      getOptionValue={getProductValue}
    />
  );
}
