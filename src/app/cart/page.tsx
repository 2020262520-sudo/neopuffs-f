"use client";

import React, { useRef, useState } from "react";
import Image from "@/components/common/SiteImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createOrderApi, getOrderDetailApi } from "@/api/order";

import BreadcrumbCart from "@/components/cart-page/BreadcrumbCart";
import ProductCard from "@/components/cart-page/ProductCard";
import { Button } from "@/components/ui/button";
import InputGroup from "@/components/ui/input-group";

import { cn } from "@/lib/utils";
import { integralCF } from "@/styles/fonts";

import { FaArrowRight } from "react-icons/fa6";
import { MdOutlineLocalOffer } from "react-icons/md";
import { TbBasketExclamation } from "react-icons/tb";

import OrderPaymentDialog from "@/components/order/OrderPaymentDialog";

import type { RootState } from "@/lib/store";
import { clearPurchasedItems } from "@/lib/features/carts/cartsSlice";
import { useAppDispatch, useAppSelector } from "@/lib/hooks/redux";

export default function CartPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const requestLock = useRef(false);
  const orderCartKey = useRef("");
  const [orderId, setOrderId] = useState("");
  const [orderAmount, setOrderAmount] = useState<number | null>(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [orderNo, setOrderNo] = useState("");
  const [orderCurrency, setOrderCurrency] = useState("CNY");
  const code = useRef<HTMLInputElement>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  // 优惠码提示
  const [couponMessage, setCouponMessage] = useState("");

  // Redux 购物车数据
  const {
    cart,
    totalPrice,
    adjustedTotalPrice,
  } = useAppSelector(
    (state: RootState) => state.carts
  );

  // 计算优惠金额
  const discountAmount = Math.max(
    0,
    totalPrice - adjustedTotalPrice
  );

  // 计算优惠比例，避免除以 0
  const discountPercentage =
    totalPrice > 0
      ? Math.round(
        (discountAmount / totalPrice) * 100
      )
      : 0;

  // 金额格式化
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  // 创建订单成功后才打开结算弹窗
  async function handleCheckout() {
    if (requestLock.current || !cart?.items.length) return;
    const purchasedItems = cart.items.map(item => ({
      ...item,
      attributes: [...item.attributes],
    }));

    const cartKey = JSON.stringify(purchasedItems);
    setCheckoutError("");
    if (orderId && orderCartKey.current === cartKey) {
      requestLock.current = true;
      setCreatingOrder(true);
      try {
        const latest = await getOrderDetailApi(orderId);
        if (latest.status !== "UNPAID") { setOrderId(""); orderCartKey.current = ""; throw new Error("原订单已不再待付款，请重新结算"); }
        setOrderAmount(Number(latest.payableAmount)); setOrderCurrency(latest.currency); setOrderNo(latest.orderNo); setCheckoutOpen(true);
      } catch (error) { setCheckoutError(error instanceof Error ? error.message : "订单核对失败"); }
      finally { requestLock.current = false; setCreatingOrder(false); }
      return;
    }
    requestLock.current = true;
    setCreatingOrder(true);
    try {
      // 只传递创建订单所需的商品字段
      const result = await createOrderApi({
        items: purchasedItems.map(item => ({
          productId: String(item.id),
          quantity: item.quantity,
          flavor: item.attributes?.[1]?.trim() || undefined,
        })),
      });
      const amount = Number(result.payableAmount);
      if (!result.id || !result.orderNo || result.status !== "UNPAID" ||
        result.payableAmount == null || !Number.isFinite(amount) || amount < 0) {
        throw new Error("创建订单接口返回的数据不完整或状态异常");
      }
      dispatch(clearPurchasedItems(purchasedItems));
      window.dispatchEvent(new Event("order-count-updated"));
      setOrderId(result.id);
      setOrderNo(result.orderNo);
      setOrderAmount(amount);
      orderCartKey.current = "";
      setOrderCurrency(result.currency ?? "CNY");
      setCheckoutOpen(true);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : "创建订单失败");
    } finally {
      requestLock.current = false;
      setCreatingOrder(false);
    }
  }

  // 应用优惠码
  function ApplyHandler() {
    const coupon = code.current?.value.trim();

    if (!coupon) {
      setCouponMessage("请输入优惠码");
      return;
    }

    // TODO: 接入优惠码验证接口
    setCouponMessage("优惠码验证服务暂未接入");
  }

  return (
    <main className="pb-24 md:pb-20">

      <div className="max-w-frame mx-auto px-4 xl:px-0">

        {cart && cart.items.length > 0 ? (
          <>
            <BreadcrumbCart />

            <h2
              className={cn(
                integralCF.className,
                "font-bold text-[32px]",
                "md:text-[40px]",
                "text-black uppercase",
                "mb-5 md:mb-6"
              )}
            >
              your cart
            </h2>

            <div
              className="
                                    flex flex-col lg:flex-row
                                    space-y-5
                                    lg:space-y-0
                                    lg:space-x-5
                                    items-start
                                "
            >

              {/* 商品展示区域 */}
              <div
                className="
                                        w-full
                                        p-3.5 md:px-6
                                        flex-col
                                        space-y-4 md:space-y-6
                                        rounded-[20px]
                                        border border-black/10
                                    "
              >
                {cart.items.map(
                  (product, idx, arr) => (
                    <React.Fragment
                      key={`${product.id}-${JSON.stringify(
                        product.attributes
                      )}`}
                    >
                      <ProductCard
                        data={product}
                      />

                      {idx < arr.length - 1 && (
                        <hr className="border-t-black/10" />
                      )}
                    </React.Fragment>
                  )
                )}
              </div>

              {/* ==================== 订单详情 ==================== */}

              <div
                className="
                                        w-full
                                        lg:max-w-[505px]
                                        p-5 md:px-6
                                        flex-col
                                        space-y-4
                                        md:space-y-6
                                        rounded-[20px]
                                        border border-black/10
                                    "
              >

                <h6
                  className="
                                            text-xl md:text-2xl
                                            font-bold text-black
                                        "
                >
                  订单详情
                </h6>

                <div className="flex flex-col space-y-5">

                  {/* 小计 */}
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black/60">
                      小计
                    </span>

                    <span className="md:text-xl font-bold">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>

                  {/* 折扣 */}
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black/60">
                      折扣 (-{discountPercentage}%)
                    </span>

                    <span className="md:text-xl font-bold text-red-600">
                      -{formatPrice(discountAmount)}
                    </span>
                  </div>

                  {/* 运费 */}
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black/60">
                      运费
                    </span>

                    <span className="md:text-xl font-bold">
                      免费
                    </span>
                  </div>

                  <hr className="border-t-black/10" />

                  {/* 总计 */}
                  <div className="flex items-center justify-between">
                    <span className="md:text-xl text-black">
                      总计
                    </span>

                    <span
                      className="
                                                    text-xl
                                                    md:text-2xl
                                                    font-bold
                                                    tabular-nums
                                                "
                    >
                      {formatPrice(adjustedTotalPrice)}
                    </span>
                  </div>
                </div>

                {/* ==================== 优惠码 ==================== */}

                <div className="flex space-x-3">

                  <InputGroup className="bg-[#F0F0F0]">

                    <InputGroup.Text>
                      <MdOutlineLocalOffer
                        className="
                                                        text-black/40
                                                        text-2xl
                                                    "
                      />
                    </InputGroup.Text>

                    <InputGroup.Input
                      type="text"
                      name="code"
                      placeholder="请输入优惠码"
                      className="
                                                    bg-transparent
                                                    placeholder:text-black/40
                                                "
                      ref={code}
                      onChange={() => {
                        setCouponMessage("");
                      }}
                    />
                  </InputGroup>

                  <Button
                    type="button"
                    className="
                                                bg-black
                                                rounded-full
                                                w-full
                                                max-w-[119px]
                                                h-[48px]
                                            "
                    onClick={ApplyHandler}
                  >
                    应用
                  </Button>
                </div>

                {/* 优惠码提示 */}
                {couponMessage && (
                  <p
                    role="status"
                    className="text-xs text-[#808080]"
                  >
                    {couponMessage}
                  </p>
                )}

                {/* ==================== 去结算按钮 ==================== */}



                <Button
                  type="button"
                  onClick={handleCheckout}
                  disabled={creatingOrder}
                  className="
                                                text-sm
                                                md:text-base
                                                font-medium
                                                bg-[#0B101A]
                                                rounded-full
                                                w-full
                                                py-4
                                                h-[54px]
                                                md:h-[60px]
                                                group
                                                hover:bg-black/80
                                                active:scale-[0.98]
                                                transition-all
                                            "
                >
                  {creatingOrder ? "正在创建订单..." : "去结算"}

                  <FaArrowRight
                    className="
                                                    text-xl
                                                    ml-2
                                                    group-hover:translate-x-1
                                                    transition-all
                                                "
                  />
                </Button>
                {checkoutError && (
                  <p role="alert" className="text-sm text-red-600">{checkoutError}</p>
                )}

              </div>
            </div>
          </>
        ) : (

          /* ==================== 空购物车 ==================== */

          <div
            className="
                                flex
                                items-center
                                flex-col
                                text-gray-300
                                mt-32
                            "
          >
            <TbBasketExclamation
              strokeWidth={1}
              className="text-6xl"
            />

            <span
              className="
                                    block
                                    mb-4 mt-3
                                    text-[#808080]
                                "
            >
              您的购物车暂无商品
            </span>

            <Button
              className="
                                    rounded-full
                                    px-7
                                    bg-[#0B101A]
                                "
              asChild
            >
              <Link href="/shop">
                浏览商品
              </Link>
            </Button>
          </div>
        )}
      </div>

      {checkoutOpen && orderId && orderAmount !== null && (
        <OrderPaymentDialog key={orderId} order={{ id: orderId, orderNo, payableAmount: orderAmount, currency: orderCurrency }}
          onClose={() => setCheckoutOpen(false)} onSuccess={() => {
            setCheckoutOpen(false); setOrderId(""); setOrderNo(""); setOrderAmount(null); orderCartKey.current = "";
            window.dispatchEvent(new Event("order-count-updated")); router.push("/user/orders?status=TOBEVERIFIED");
          }} />
      )}
    </main>
  );
}