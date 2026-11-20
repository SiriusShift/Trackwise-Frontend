import { api } from "@/shared/services/api";

export const loansApi = api
  .enhanceEndpoints({ addTagTypes: ["Loans"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getLoans: builder.query({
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
