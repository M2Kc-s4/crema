import { Button, Column, Container, Grid, Page, Row, Section, Spacer, Text } from "@/shared/ui/layout";
import { AddToCartDialog } from "../cart/add-to-cart-dialog";
import { CATEGORIES, Category, Product } from "domain/product";
import { ErrorFeedback, Feedback, LoadingFeedback } from "@/shared/ui/feedback";
import { Coffee } from "lucide-react";
import { ProductCard } from "./product-card";
import { useQuery } from "@/shared/lib/useQuery";
import { catalogApi } from "./api";
import { useState } from "react";
import type { Order, OrderStatus } from "domain/order";
import { useNavigate } from "react-router-dom";
import { ROUTES } from "@/app/routes";

export function CatalogPage() {
    const { data: catalog, isLoading, error } = useQuery(catalogApi.getCatalog)

    const [selected, setSelected] = useState<Product | null>(null)
    const [category, setCategory] = useState<Category>('coffee')

    if (isLoading) return <LoadingFeedback />
    if (error) return <ErrorFeedback message={error.message} />

    const { products, order } = catalog

    const onProductSelect = (p: Product) => () => setSelected(p)
    const onDialogClose = () => setSelected(null)


    return (
        <>
            <Page className="bg-roast text-milk max-w-none">
                <Container>
                    <h1 className="max-w-[16ch] text-[clamp(30px,5vw,50px)]">
                        Заберите кофе, пока он ещё горячий
                    </h1>
                </Container>
            </Page>
            <Page>
                {selected && <AddToCartDialog product={selected} onClose={onDialogClose} />}
                {order && <CurrentOrder order={order} />}

                <Row line>
                    {CATEGORIES.map(c =>
                        <Button tab key={c} onClick={() => setCategory(c)}>{c}</Button>
                    )}
                </Row>

                {products[category].length
                    ?   <Grid>
                            {products[category].map(p => 
                                <ProductCard key={p.id} product={p} onSelect={onProductSelect(p)} />
                            )}
                        </Grid>
                    :   <Feedback title="Нет товаров" icon={Coffee} />
                }
            </Page>
        </>
    )
}

const STATUS_LABEL: Record<OrderStatus, string> = {
    progress: "Готовится",
    issued: "Готов к выдаче",
    pickedUp: "Забран",
}

type CurrentOrderProps = {
    order: Order
}

function CurrentOrder({ order }: CurrentOrderProps) {
    const navigate = useNavigate()
    const count = order.items.reduce((sum, i) => sum + i.qty, 0)

    const onTrack = () => navigate(ROUTES.track)

    return (
        <Section dark sm>
            <Row>
                <Column gap={0}>
                    <Text bold>Ваш заказ: {STATUS_LABEL[order.status]}</Text>
                    <Text sm muted>{count} шт. · {order.total} ₽</Text>
                </Column>
                <Spacer />
                <Button sm gold onClick={onTrack}>Следить</Button>
            </Row>
        </Section>
    )
}