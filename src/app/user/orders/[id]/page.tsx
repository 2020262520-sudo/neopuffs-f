export default function OrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  return (
    <div className="container mx-auto p-6">
      <h1 className="text-2xl font-bold">订单详情</h1>
      <p className="mt-4">订单 ID：{params.id}</p>
    </div>
  );
}
