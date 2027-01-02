export type ProductBrandFilter = {
    brandId?: string;
    title?: string;
};

export function buildProductQuery(
    page = 1,
    pageSize = 20,
    filter: ProductBrandFilter = {},
    existingFilter: Record<string, unknown> = {},
    sort: [string, "ASC" | "DESC"] = ["id", "ASC"]
) {
    const start = (page - 1) * pageSize;

    const finalFilter = { ...existingFilter };

    delete finalFilter.brandId;
    delete finalFilter.title;

    if (filter.brandId) {
        finalFilter.brandId = filter.brandId;
    }

    if (filter.title?.trim()) {
        finalFilter.title = filter.title.trim();
    }

    return {
        range: JSON.stringify([
            start,
            start + pageSize - 1,
        ]),
        sort: JSON.stringify(sort),
        filter: JSON.stringify(finalFilter),
    };
}
