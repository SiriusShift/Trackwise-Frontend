import { api } from "@/shared/services/api";
import { LoansResponse } from "../types/loans.types";

export const loansApi = api
  .enhanceEndpoints({ addTagTypes: ["Loans"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getLoans: builder.query<LoansResponse, Record<string, unknown>>({
        query: (params) => ({
          url: "/loans",
          method: "GET",
          params,
        }),
        providesTags: ["Loans"],
      }),
    }),
  });

export const { useGetLoansQuery } = loansApi;
