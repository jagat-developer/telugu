import styles from "../admin.module.css";

export default function AdminDashboard() {
    return (
        <div>
            <h1 className="text-2xl font-bold mb-6 text-gray-800">Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Stat Card 1 */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase mb-2">Total Users</div>
                    <div className="text-3xl font-bold text-gray-800">1,234</div>
                    <div className="text-green-500 text-sm mt-2 flex items-center gap-1">
                        <span>+12%</span>
                        <span className="text-gray-400">from last month</span>
                    </div>
                </div>

                {/* Stat Card 2 */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase mb-2">Active Listings</div>
                    <div className="text-3xl font-bold text-gray-800">567</div>
                    <div className="text-green-500 text-sm mt-2 flex items-center gap-1">
                        <span>+5%</span>
                        <span className="text-gray-400">from last month</span>
                    </div>
                </div>

                {/* Stat Card 3 */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase mb-2">Pending Approval</div>
                    <div className="text-3xl font-bold text-yellow-600">23</div>
                    <div className="text-gray-400 text-sm mt-2">Requires attention</div>
                </div>

                {/* Stat Card 4 */}
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
                    <div className="text-gray-500 text-sm font-medium uppercase mb-2">Reports</div>
                    <div className="text-3xl font-bold text-red-600">5</div>
                    <div className="text-red-500 text-sm mt-2">Unresolved</div>
                </div>
            </div>
        </div>
    );
}
