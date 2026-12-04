import type { Content, TDocumentDefinitions } from "pdfmake/interfaces"
import { Order, type OrderItem } from "domain/order"
import { formatDate, loadPdfMake, money, MUTED } from "@/shared/lib"


function itemCell(item: OrderItem): Content {
    const choices = Object.entries(item.choices)
        .map(([option, variant]) => `${option}: ${variant}`)
        .join(", ")

    if (!choices) return item.name

    return { stack: [item.name, { text: choices, color: MUTED, fontSize: 9 }] }
}


export async function downloadOrderReceipt(order: Order) {
    const pdfMake = await loadPdfMake()

    const totals: Content[] = []

    if (order.discount > 0) {
        totals.push(
            { text: `Сумма: ${money(Order.subtotal(order))}`, alignment: "right" },
            { text: `Скидка: -${money(order.discount)}`, alignment: "right" },
        )
    }

    totals.push({
        text: `Итого: ${money(order.total)}`,
        alignment: "right",
        bold: true,
        fontSize: 14,
        margin: [0, 4, 0, 0],
    })

    const doc: TDocumentDefinitions = {
        info: { title: "Чек заказа" },
        pageSize: "A5",
        pageMargins: [32, 40, 32, 40],
        defaultStyle: { font: "Roboto", fontSize: 10 },

        content: [
            { text: "Чек заказа", fontSize: 18, bold: true },
            { text: `${formatDate(order.createdAt)} · …${order.id.slice(-6)}`, color: MUTED, margin: [0, 2, 0, 16] },

            {
                layout: "lightHorizontalLines",
                table: {
                    headerRows: 1,
                    widths: ["*", "auto", "auto", "auto"],
                    body: [
                        [
                            { text: "Позиция", bold: true },
                            { text: "Кол-во", bold: true, alignment: "right" },
                            { text: "Цена", bold: true, alignment: "right" },
                            { text: "Сумма", bold: true, alignment: "right" },
                        ],
                        ...order.items.map(item => [
                            itemCell(item),
                            { text: String(item.qty), alignment: "right" as const },
                            { text: money(item.unitPrice), alignment: "right" as const },
                            { text: money(item.unitPrice * item.qty), alignment: "right" as const },
                        ]),
                    ],
                },
            },

            { stack: totals, margin: [0, 12, 0, 0] },
        ],
    }

    await pdfMake.createPdf(doc).download(`receipt-${order.id.slice(-6)}.pdf`)
}