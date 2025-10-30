import type { Customer, Product } from "@/api/index.ts";

export interface FilterState {
  finalized: string;
  paid: string;
  dateFrom: string;
  dateTo: string;
  deadlineFrom: string;
  deadlineTo: string;
  minTotal: string;
  maxTotal: string;
  minTax: string;
  maxTax: string;
}

export interface FilterItem {
  field: string;
  operator: string;
  value: string | number | boolean;
}

export const defaultFilterState: FilterState = {
  finalized: "",
  paid: "",
  dateFrom: "",
  dateTo: "",
  deadlineFrom: "",
  deadlineTo: "",
  minTotal: "",
  maxTotal: "",
  minTax: "",
  maxTax: "",
};

/**
 * Converts filter form state into an API-compatible filter array
 */
export function buildFilterArray(
  customer: Customer | null,
  product: Product | null,
  filter: FilterState
): FilterItem[] {
  const filterArray: FilterItem[] = [];

  // Entity filters
  if (customer) {
    filterArray.push({ field: "customer_id", operator: "eq", value: customer.id });
  }

  if (product) {
    filterArray.push({ field: "invoice_lines.product_id", operator: "eq", value: product.id });
  }

  // Boolean filters
  if (filter.finalized) {
    filterArray.push({ field: "finalized", operator: "eq", value: filter.finalized === "yes" });
  }

  if (filter.paid) {
    filterArray.push({ field: "paid", operator: "eq", value: filter.paid === "yes" });
  }

  // NOTE: Filters are not working as expected (maybe) — bring this up during the interview.
  // This might be a backend issue (needs to be clarified with the backend team),
  // or I may be missing something on the frontend side.
  // Sending [{"field":"total","operator":"gteq","value":200000}] returns null/empty results OR
  // Sending [{"field":"total","operator":"gteq","value":300000}] returns null/empty results
  // The implementation matches the API docs: https://jean-test-api.herokuapp.com/api-docs/index.html

  // Range filters - data-driven approach
  const rangeFilters: Array<{
    field: string;
    from: string;
    to: string;
    parse?: (v: string) => number;
  }> = [
    { field: "date", from: filter.dateFrom, to: filter.dateTo },
    { field: "deadline", from: filter.deadlineFrom, to: filter.deadlineTo },
    { field: "total", from: filter.minTotal, to: filter.maxTotal, parse: parseFloat },
    { field: "tax", from: filter.minTax, to: filter.maxTax, parse: parseFloat },
  ];

  rangeFilters.forEach(({ field, from, to, parse }) => {
    if (from) {
      filterArray.push({ field, operator: "gteq", value: parse ? parse(from) : from });
    }

    if (to) {
      filterArray.push({ field, operator: "lteq", value: parse ? parse(to) : to });
    }
  });

  return filterArray;
}
