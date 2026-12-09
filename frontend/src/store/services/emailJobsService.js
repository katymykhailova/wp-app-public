import { baseApi } from "@/store/api/baseApi";

export const emailJobsAPI = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    createEmailJob: builder.mutation({
      query: (body) => ({
        url: "/app/email-jobs",
        method: "POST",
        body,
      }),
    }),

    getEmailJob: builder.query({
      query: (jobId) => ({
        url: `/app/email-jobs/${jobId}`,
      }),
      keepUnusedDataFor: 0,
    }),

    getEmailJobs: builder.query({
      query: (jobIds) => ({
        url: "/app/email-jobs/status",
        method: "POST",
        body: { jobIds },
      }),
      keepUnusedDataFor: 0,
    }),
  }),
});

export const {
  useCreateEmailJobMutation,
  useGetEmailJobQuery,
  useGetEmailJobsQuery,
} = emailJobsAPI;
