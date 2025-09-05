import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default icon issue with Leaflet and Webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

interface LocationPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectLocation,
  initialLat = 51.505, // Default to London
  initialLng = -0.09,
}) => {
  const [selectedPosition, setSelectedPosition] =
    useState<L.LatLngLiteral | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedPosition({ lat: initialLat, lng: initialLng });
    }
  }, [isOpen, initialLat, initialLng]);

  const MapEvents = () => {
    useMapEvents({
      click: (e) => {
        setSelectedPosition(e.latlng);
      },
    });
    return null;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-11/12 md:w-2/3 lg:w-1/2 max-h-[90vh] flex flex-col">
        <h2 className="text-2xl font-bold mb-4 text-gray-800">
          Select Location on Map
        </h2>
        <div className="flex-grow mb-4 rounded-lg overflow-hidden h-96">
          <MapContainer
            center={selectedPosition || { lat: initialLat, lng: initialLng }}
            zoom={13}
            scrollWheelZoom={true}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {selectedPosition && <Marker position={selectedPosition} />}
            <MapEvents />
          </MapContainer>
        </div>

        {selectedPosition && (
          <p className="text-gray-700 mb-4">
            Selected: Lat: {selectedPosition.lat.toFixed(4)}, Lng:{" "}
            {selectedPosition.lng.toFixed(4)}
          </p>
        )}
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition duration-200"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              if (selectedPosition) {
                onSelectLocation(selectedPosition.lat, selectedPosition.lng);
              }
              onClose();
            }}
            disabled={!selectedPosition}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
          >
            Confirm Location
          </button>
        </div>
      </div>
    </div>
  );
};

export default LocationPickerModal;
