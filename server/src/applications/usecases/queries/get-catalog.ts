import type { IReader } from "@/applications/ports/ipersistance";
import { fromEntries } from "domain/lib";
import type { Order } from "domain/order";
import { CATEGORIES, Category, Product } from "domain/product";
import { ErrNotFound, ID } from "domain/shared";
import type { User } from "domain/user";


type Command = {
    userId: string
}

export type Catalog = {
    order: Order | null
    products: Record<Category, Product[]>
}

export async function getCatalogUseCase(cmd: Command, reader: IReader): Promise<Catalog> {
    const userId = ID<User>(cmd.userId)

    const user = await reader.users.getByID(userId)
    if (!user) throw ErrNotFound

    const order = await reader.orders.getOpenedByUser(user)

    const products = await reader.products.getAll()

    const map = fromEntries(CATEGORIES.map(c => [c, [] as Product[]]))

    for (const product of products) {
        map[product.category].push(product)
    }

    return {
        order,
        products: map
    }
}