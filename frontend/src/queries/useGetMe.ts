import {queryOptions, useQuery} from "@tanstack/react-query";
import {User} from "../types.ts";
import {userClient} from "../api/user.client.ts";

export const GET_ME_QUERY_KEY = 'getGetMe';

export const getMeQueryOptions = () => queryOptions<User>({
    queryKey: [GET_ME_QUERY_KEY],

    queryFn: async () => {
        const {data} = await userClient.me();
        return data;
    },

    retry: false
});

export const useGetMe = () => useQuery(getMeQueryOptions());
