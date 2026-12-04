import { loadPdfMake, money, MUTED } from "@/shared/lib"
import type { TDocumentDefinitions } from "pdfmake/interfaces"
import type { Stats } from "server/applications/usecases/queries/get-stats"


export async function downloadRevenueReport(stats: Stats) {
    const pdfMake = await loadPdfMake()

    const now = new Date()
    const generatedAt = now.toLocaleString("ru-RU", { dateStyle: "long", timeStyle: "short" })

    const doc: TDocumentDefinitions = {
        info: { title: "Отчёт о выручке" },
        pageSize: "A4",
        pageMargins: [40, 48, 40, 48],
        defaultStyle: { font: "Roboto", fontSize: 11 },

        content: [
            { text: "Отчёт о выручке", style: "title" },
            { text: `Сформирован ${generatedAt}`, color: MUTED, margin: [0, 2, 0, 20] },

            { text: "Итоги", style: "heading" },
            {
                layout: "lightHorizontalLines",
                table: {
                    widths: ["*", "auto"],
                    body: [
                        ["Выручка", { text: money(stats.revenue), alignment: "right", bold: true }],
                        ["Заказов", { text: String(stats.ordersCount), alignment: "right" }],
                        ["Средний чек", { text: money(Math.round(stats.averageCheck)), alignment: "right" }],
                    ],
                },
            },

            { text: "Популярные продукты", style: "heading" },
            stats.topProducts.length === 0
                ? { text: "Нет данных", color: MUTED }
                : {
                    layout: "lightHorizontalLines",
                    table: {
                        headerRows: 1,
                        widths: ["auto", "*", "auto"],
                        body: [
                            [
                                { text: "№", bold: true },
                                { text: "Продукт", bold: true },
                                { text: "Продано, шт.", bold: true, alignment: "right" },
                            ],
                            ...stats.topProducts.map((p, i) => [
                                String(i + 1),
                                p.name,
                                { text: String(p.qty), alignment: "right" as const },
                            ]),
                        ],
                    },
                },
        ],

        styles: {
            title: { fontSize: 20, bold: true },
            heading: { fontSize: 13, bold: true, margin: [0, 20, 0, 8] },
        },
    }

    await pdfMake.createPdf(doc).download(`revenue-report-${now.toISOString().slice(0, 10)}.pdf`)
}
