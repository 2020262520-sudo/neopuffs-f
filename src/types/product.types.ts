export type Discount = {
    amount: number;
    percentage: number;
};

export type SpecItem = {
    label: string;
    value: string;
};
export type FlavorItem = {
    name: string;
    code: string;
    state: boolean;
};

export type Product = {
    id: string;
    title: string;
    description?: string;
    srcUrl: string;
    gallery?: string[];
    price: number;
    discount: Discount;
    rating: number;
    specs?: SpecItem[];
    flavor?: FlavorItem[];
};
