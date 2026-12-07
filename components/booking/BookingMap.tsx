'use client'

import type { BookingPoint } from "../../data/booking"
import "mapbox-gl/dist/mapbox-gl.css"
import mapboxgl from "mapbox-gl"
import { useEffect, useRef, useState } from "react"
import Map, { Layer, Source, type MapRef } from "react-map-gl/mapbox"
import { CITY_COORDINATES } from "../../data/locations"

const MAP_ZOOM = 5
const CAMERA_DELAY_MS = 300 // оверлей тает 500ms: к этому моменту карта уже почти видна
const CAMERA_DURATION_MS = 1200 // длительность зума, чтобы он читался глазом
const REVEAL_FALLBACK_MS = 1500 // страховка: если idle не пришёл, всё равно открываем карту

interface BookingMapProps {
    pickUp: BookingPoint;
    dropOff: BookingPoint;
}

export default function BookingMap({ pickUp, dropOff }: BookingMapProps) {
    const mapboxAccessToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    const mapRef = useRef<MapRef>(null)
    const cameraTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isLoadedOnceRef = useRef(false) // карта уже загружалась хотя бы раз
    const [routeGeometry, setRouteGeometry] = useState<any>(null)
    const [isMapReady, setIsMapReady] = useState(false)

    const PUCoords = CITY_COORDINATES[pickUp.location]
    const DOCoords = CITY_COORDINATES[dropOff.location]
    const isSameCity = pickUp.location === dropOff.location

    

    // Зум камеры с паузой: пока оверлей растворяется, зум ещё не начался
    function playCamera(map: mapboxgl.Map) {
        if (cameraTimerRef.current) clearTimeout(cameraTimerRef.current)

        cameraTimerRef.current = setTimeout(() => {
            if (isSameCity) {
                map.flyTo({ center: PUCoords, zoom: 10, duration: CAMERA_DURATION_MS })
            } else {
                map.fitBounds(getBounds(PUCoords, DOCoords), { padding: 48, duration: CAMERA_DURATION_MS })
            }
        }, CAMERA_DELAY_MS)
    }

    // Next с cacheComponents прячет страницу при уходе и показывает обратно при back/forward:
    // состояние сохраняется, onLoad второй раз не срабатывает.
    // При скрытии у эффекта вызывается cleanup, при показе он запускается снова. Это и используем.
    useEffect(() => {
        let fallbackTimer: ReturnType<typeof setTimeout> | null = null
        const map = mapRef.current?.getMap()

        // Повторный показ (первый запуск обрабатывает onLoad)
        if (map && isLoadedOnceRef.current) {
            let isRevealed = false

            const reveal = () => {
                if (isRevealed) return
                isRevealed = true
                setIsMapReady(true)
                playCamera(map)
            }

            map.resize() // пока страница была скрыта, размер контейнера был 0
            map.jumpTo({ center: PUCoords, zoom: MAP_ZOOM }) // камера на старт, чтобы зум проигрался заново
            map.once("idle", reveal)
            fallbackTimer = setTimeout(reveal, REVEAL_FALLBACK_MS)
        }

        // Скрытие страницы или размонтирование: возвращаем оверлей и гасим таймеры
        return () => {
            if (fallbackTimer) clearTimeout(fallbackTimer)
            if (cameraTimerRef.current) clearTimeout(cameraTimerRef.current)
            setIsMapReady(false)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    async function handleMapLoad() {
        const map = mapRef.current?.getMap()
        if (!map) return

        isLoadedOnceRef.current = true

        // 1. Маркеры ставим сразу: пока карта под оверлеем, это незаметно
        const pickUpPin = createPinElement("/map/marker1.svg", "Pick-Up")
        new mapboxgl.Marker({ element: pickUpPin, anchor: "bottom" })
            .setLngLat(PUCoords)
            .addTo(map)

        if (!isSameCity) {
            const dropOffPin = createPinElement("/map/marker2.svg", "Drop-Off")
            new mapboxgl.Marker({ element: dropOffPin, anchor: "bottom" })
                .setLngLat(DOCoords)
                .addTo(map)
        }

        // 2. Открываем карту СРАЗУ: событие load = стиль и тайлы стартового вида готовы
        setIsMapReady(true)

        // 3. Камеру двигаем после паузы, пока оверлей растворяется: зум виден целиком
        playCamera(map)

        // 4. Маршрут запрашиваем независимо от камеры, он дорисуется, когда придёт ответ
        if (!isSameCity) {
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

                {/* Оверлей лоадера: плавно исчезает, когда карта готова. Возвращается при повторном показе страницы */}
                <div
                    role="status"
                    aria-hidden={isMapReady}
                    className={`absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-secondary-100 transition-opacity duration-500 ${
                        isMapReady ? "opacity-0 pointer-events-none" : "opacity-100"
                    }`}
                >
                    <div className="w-[32px] h-[32px] rounded-full border-[3px] border-primary-100 border-t-primary-500 animate-spin motion-reduce:animate-none" />
                    <span className="booking-label animate-pulse">Loading map...</span>
                </div>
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

export function getBounds(PUCoords: [number, number], DOCoords: [number, number]): [[number, number], [number, number]] {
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