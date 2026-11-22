import { api } from "@/shared/api";
import { Product } from "domain/product";
import type { Catalog } from "server/applications/usecases/queries/get-catalog";
import type { AddToCartRequest } from "server/presentation/cart";

export const catalogApi = {
    getCatalog: () => api.get<Catalog>('/catalog')
}