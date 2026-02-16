import LocationsManager from "@/components/admin/LocationsManager";

export default function LocationsPage() {
    return (
        <div>
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Locations Management</h1>
                    <p className="text-gray-500 mt-1">Manage States and Cities for the application.</p>
                </div>
            </div>

            <LocationsManager />
        </div>
    );
}
