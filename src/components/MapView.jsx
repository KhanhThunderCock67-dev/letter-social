import { useEffect, useRef } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";

const HCM = [106.7009, 10.7769]; // [longitude, latitude]

function MapView({
  onLocationChange,
  initialCenter,
  initialZoom = 11,
  showGeocoder = true,
  readOnly = false,
  compact = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const rawToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "";
  const hasValidToken =
    Boolean(rawToken) && !rawToken.includes("DAN_TOKEN_PUBLIC_CUA_BAN");

  const centerLng = initialCenter ? initialCenter[0] : HCM[0];
  const centerLat = initialCenter ? initialCenter[1] : HCM[1];

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    if (!hasValidToken || !containerRef.current) return undefined;

    const startCenter = [centerLng, centerLat];
    const map = new mapboxgl.Map({
      accessToken: rawToken,
      container: containerRef.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: startCenter,
      zoom: initialZoom,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(startCenter)
      .addTo(map);
    markerRef.current = marker;

    let geocoder = null;
    function handleGeocoderResult(event) {
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({
        lng,
        lat,
        placeName: event.result.place_name || "",
      });
    }

    if (showGeocoder && !readOnly) {
      geocoder = new MapboxGeocoder({
        accessToken: rawToken,
        mapboxgl,
        marker: false,
        placeholder: "Tìm địa điểm...",
      });
      map.addControl(geocoder, "top-left");
      geocoder.on("result", handleGeocoderResult);
    }

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lng, lat });
    }

    if (!readOnly) {
      map.on("click", selectPoint);
    }

    return () => {
      if (geocoder) geocoder.off("result", handleGeocoderResult);
      if (!readOnly) map.off("click", selectPoint);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [hasValidToken, rawToken, centerLng, centerLat, initialZoom, showGeocoder, readOnly]);

  if (!hasValidToken) {
    return (
      <p className="api-banner is-error" role="alert">
        Chưa cấu hình VITE_MAPBOX_TOKEN. Hãy dán Public Access Token (bắt đầu
        bằng <code>pk.</code>) vào tệp <code>.env.local</code> rồi khởi động lại{" "}
        <code>npm run dev</code>.
      </p>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`map-container ${compact ? "is-compact" : ""}`}
      aria-label={readOnly ? "Bản đồ vị trí bài viết" : "Bản đồ chọn vị trí"}
    />
  );
}

export default MapView;
