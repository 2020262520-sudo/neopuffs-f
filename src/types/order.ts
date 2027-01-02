export type OrderStatus =
    | "UNPAID"
    | "TOBEVERIFIED"
    | "PENDING"
    | "SHIPPING"
    | "COMPLETED"
    | "CANCELLED";

export type OrderFilter = "ALL" | "AFTERSALE" | OrderStatus;
// 创建订单商品参数
export interface CreateOrderItem {
    productId: string;
    quantity: number;
    flavor?: string;
}

// 创建订单参数
export interface CreateOrderParams {
    items: CreateOrderItem[];
}

export interface OrderItem {
    id: string;
    productId: string | null;
    productName: string;
    productImage: string;
    specs?: unknown;
    flavor?: string | null;
    unitPrice: string | number;
    quantity: number;
    subtotal: string | number;
}

export interface Order {
    id: string;
    orderNo: string;
    userId: string;
    status: OrderStatus;
    afterSalePending?: boolean;

    totalAmount: string | number;
    discountAmount: string | number;
    shippingFee: string | number;
    payableAmount: string | number;

    currency: string;

    receiverName: string;
    receiverPhone: string;
    receiverAddress: string;

    trackingNo?: string | null;
    shippingCompany?: string | null;
    remark?: string | null;

    createdAt: string;
    updatedAt: string;

    paidAt?: string | null;
    shippedAt?: string | null;
    completedAt?: string | null;
    cancelledAt?: string | null;

    items: OrderItem[];
}

export interface OrderQuery {
    status?: OrderStatus;
    afterSale?: "ACTIVE";
    page?: number;
    limit?: number;
}

export interface OrderListResponse {
    items: Order[];
    total: number;
    page: number;
    limit: number;
}

export interface OrderCount {
    afterSale: number;
    unpaid: number;
    tobeverified: number;
    pending: number;
    shipping: number;
    completed: number;
    cancelled: number;
}
