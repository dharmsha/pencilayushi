import StatCard from "@/app/components/StatCard"

export default function DashboardPage() {
  return (
    <div>
      <h2 className="text-3xl font-bold mb-6">Dashboard</h2>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Customers" value="120" />
        <StatCard title="Active Products" value="85" />
        <StatCard title="Revenue" value="₹1,25,000" />
      </div>

      {/* Customer Product Table */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Customer Products</h3>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b">
              <th className="py-2">Customer Name</th>
              <th>Mobile</th>
              <th>Product</th>
              <th>Purchase Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr className="border-b hover:bg-gray-50">
              <td className="py-2">Ram Kumar</td>
              <td>938474383</td>
              <td>Pncil AI Course</td>
              <td>24-12-2025</td>
              <td className="text-green-600 font-semibold">Active</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
