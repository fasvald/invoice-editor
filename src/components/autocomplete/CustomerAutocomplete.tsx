/**
 * Architectural decision for future:
 * Refactor the component to allow passing any value together with a callback.
 * The component should no longer depend on a fixed object structure, enabling more
 * flexible usage and avoiding duplicated logic.
 */

import { useCallback, type JSX } from "react";

import { AsyncPaginate, type LoadOptions } from "react-select-async-paginate";

import type { Customer } from "@/api/index.ts";
import { useApi } from "@/api/index.ts";

import type { GroupBase } from "react-select";

interface CustomerAutocompleteProps {
  value: Customer | null;
  inputId?: string;
  disabled?: boolean;
  required?: boolean;
  onChange: (Customer: Customer | null) => void;
}

const defaultAdditional = { page: 1 };

const getCustomerLabel = (customer: Customer): string =>
  `${customer.first_name} ${customer.last_name}`;

const getCustomerValue = (customer: Customer): string => customer.id.toString();

export function CustomerAutocomplete({
  value,
  inputId,
  disabled,
  required,
  onChange,
}: CustomerAutocompleteProps): JSX.Element {
  const api = useApi();

  const loadOptions: LoadOptions<Customer, GroupBase<Customer>, { page: number }> = useCallback(
    async (search, _loadedOptions, additional) => {
      const page = additional?.page ?? 1;

      const { data } = await api.getSearchCustomers({
        query: search,
        per_page: 10,
        page,
      });

      return {
        options: data.customers,
        hasMore: data.pagination.page < data.pagination.total_pages,
        additional: {
          page: page + 1,
        },
      };
    },
    [api]
  );

  // One of the improvements - to be able to choose multiple customers, so we could use
  // this feature - https://pennylane.readme.io/docs/setting-up-filters#example-2--filter-the-invoices-per-multiple-customer-id
  return (
    // Fixed the UX of the component by enabling some of the crucial props for react-select, that leads to bugs (e.g. highlight of everything)
    // P.S. By default (and on purpose) react-select is not "feels like input of edit" so you need to work like a select (dropdown)
    <AsyncPaginate
      inputId={inputId}
      placeholder="Search a customer"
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
      getOptionLabel={getCustomerLabel}
      // React-select uses object reference equality by default
      // Every option object is "different" even if it's the same customer
      getOptionValue={getCustomerValue}
    />
  );
}
