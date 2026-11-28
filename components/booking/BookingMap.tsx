'use client'

import type { BookingPoint } from "../../data/booking"
import "mapbox-gl/dist/mapbox-gl.css"
import mapboxgl from "mapbox-gl"
import { useRef, useState } from "react"
import Map, { Layer, Source, type MapRef } from "react-map-gl/mapbox"
import { CITY_COORDINATES } from "../../data/locations"

const MAP_ZOOM = 5

interface BookingMapProps {
    pickUp: BookingPoint;
    dropOff: BookingPoint;
}

export default function BookingMap({ pickUp, dropOff }: BookingMapProps) {
    const mapboxAccessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    const mapRef = useRef<MapRef>(null)
    const [routeGeometry, setRouteGeometry] = useState<any>(null)

    const PUCoords = CITY_COORDINATES[pickUp.location]
    const DOCoords = CITY_COORDINATES[dropOff.location]

    function getBounds(): [[number, number], [number, number]] {
        const minPoint: [number, number] = [
            Math.min(PUCoords[0], DOCoords[0]),
            Math.min(PUCoords[1], DOCoords[1]),
        ]
        const maxPoint: [number, number] = [
            Math.max(PUCoords[0], DOCoords[0]),
            Math.max(PUCoords[1], DOCoords[1]),
        ]
        return [minPoint, maxPoint]
    }

    async function handleMapLoad() {
        const map = mapRef.current?.getMap()
        if (!map) return

        // 1. Создаем маркер Pick-Up напрямую в живом инстансе Mapbox
        const pickUpPin = createPinElement("/map/marker1.svg", "Pick-Up")
        new mapboxgl.Marker({ element: pickUpPin, anchor: "bottom" })
            .setLngLat(PUCoords)
            .addTo(map)

        // 2. Если города разные — ставим второй маркер, зумим камеру и строим маршрут
        if (pickUp.location !== dropOff.location) {
            const dropOffPin = createPinElement("/map/marker2.svg", "Drop-Off")
            new mapboxgl.Marker({ element: dropOffPin, anchor: "bottom" })
                .setLngLat(DOCoords)
                .addTo(map)

            const bounds = getBounds()
            map.fitBounds(bounds, {
                padding: 48,
                duration: 800,
            })

            try {
                const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${PUCoords[0]},${PUCoords[1]};${DOCoords[0]},${DOCoords[1]}?geometries=geojson&access_token=${mapboxAccessToken}`
                const res = await fetch(url)
                const data = await res.json()

                if (data.routes?.[0]?.geometry) {
                    setRouteGeometry(data.routes[0].geometry)
                }
            } catch {
                return
            }
        } else {
            map.flyTo({
                center: PUCoords,
                zoom: 10,
                duration: 800,
            })
        }
    }

    return (
        <section className="booking-card flex flex-col gap-6">
            <h2 className="booking-card-title">Rental Route</h2>

            <div className="h-[220px] md:h-[300px] rounded-[10px] overflow-hidden relative">
                <Map
                    mapboxAccessToken={mapboxAccessToken}
                    initialViewState={{
                        longitude: PUCoords[0],
                        latitude: PUCoords[1],
                        zoom: MAP_ZOOM,
                    }}
                    mapStyle="/map-style.json"
                    onLoad={handleMapLoad}
                    ref={mapRef}
                    style={{ width: "100%", height: "100%" }}
                >
                    {routeGeometry && (
                        <Source
                            id="rental-route"
                            type="geojson"
                            data={{
                                type: "Feature",
                                properties: {},
                                geometry: routeGeometry,
                            }}
                        >
                            <Layer
                                id="rental-route-line"
                                type="line"
                                layout={{
                                    "line-join": "round",
                                    "line-cap": "round",
                                }}
                                paint={{
                                    "line-color": "#3563E9",
                                    "line-width": 4,
                                }}
                            />
                        </Source>
                    )}
                </Map>
            </div>

            <div className="flex flex-col gap-6">
                <RoutePoint title="Pick - Up" number={1} point={pickUp} />
                <div className="h-px w-full bg-secondary-100" />
                <RoutePoint title="Drop - Off" number={2} point={dropOff} />
            </div>
        </section>
    )
}

function createPinElement(src: string, alt: string): HTMLImageElement {
    const img = document.createElement("img")
    img.src = src
    img.alt = alt
    img.className = "w-[24px] h-[24px]"
    return img
}

function RoutePoint({ title, number, point }: { title: string; number: 1 | 2; point: BookingPoint }) {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 h-[24px]">
                <img src={`/rental-details/circle${number}.svg`} alt="" className="w-[16px] h-[16px]" />
                <h3 className="text-s-8 font-semibold leading-[150%] tracking-[-0.02em] text-secondary-500">{title}</h3>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <PointField label="Locations" value={point.location} />
                <PointField label="Date" value={point.date} />
                <PointField label="Time" value={point.time} />
            </div>
        </div>
    )
}

function PointField({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-col gap-1">
            <span className="booking-label">{label}</span>
            <span className="booking-value">{value}</span>
        </div>
    )
}