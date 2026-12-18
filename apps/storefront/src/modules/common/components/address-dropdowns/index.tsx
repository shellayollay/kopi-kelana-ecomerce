"use client"

import React, { useEffect, useState, useRef } from "react"
import { sdk } from "@lib/config"
import Input from "@modules/common/components/input"

type DestinationItem = {
  id: number | string
  subdistrict_name?: string
  district_name?: string
  city_name?: string
  province_name?: string
  zip_code?: string
  label?: string
}

type AddressDropdownsProps = {
  prefix?: string
  defaultProvince?: string
  defaultCity?: string
  defaultPostalCode?: string
  defaultDestinationId?: string
  defaultSubdistrict?: string
  required?: boolean
}

export default function AddressDropdowns({
  prefix = "",
  defaultProvince = "",
  defaultCity = "",
  defaultPostalCode = "",
  defaultDestinationId = "",
  defaultSubdistrict = "",
  required = true,
}: AddressDropdownsProps) {
  const [searchQuery, setSearchQuery] = useState(
    defaultDestinationId || defaultCity || defaultProvince
      ? [defaultSubdistrict || defaultCity, defaultProvince, defaultPostalCode].filter(Boolean).join(", ")
      : ""
  )
  const [results, setResults] = useState<DestinationItem[]>([])
  const [loading, setLoading] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false)

  const [selectedProvince, setSelectedProvince] = useState(defaultProvince)
  const [selectedCity, setSelectedCity] = useState(defaultCity)
  const [selectedDestinationId, setSelectedDestinationId] = useState(defaultDestinationId)
  const [postalCode, setPostalCode] = useState(defaultPostalCode)

  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (defaultProvince && defaultProvince !== selectedProvince) {
      setSelectedProvince(defaultProvince)
    }
  }, [defaultProvince])

  useEffect(() => {
    if (defaultCity && defaultCity !== selectedCity) {
      setSelectedCity(defaultCity)
    }
  }, [defaultCity])

  useEffect(() => {
    if (defaultDestinationId && defaultDestinationId !== selectedDestinationId) {
      setSelectedDestinationId(defaultDestinationId)
    }
  }, [defaultDestinationId])

  useEffect(() => {
    if (defaultPostalCode && defaultPostalCode !== postalCode) {
      setPostalCode(defaultPostalCode)
    }
  }, [defaultPostalCode])

  useEffect(() => {
    if (defaultProvince || defaultCity || defaultPostalCode || defaultDestinationId) {
      setSelectedProvince(defaultProvince)
      setSelectedCity(defaultCity)
      setSelectedDestinationId(defaultDestinationId)
      setPostalCode(defaultPostalCode)
      setSearchQuery([defaultSubdistrict || defaultCity, defaultProvince, defaultPostalCode].filter(Boolean).join(", "))
    }
  }, [defaultProvince, defaultCity, defaultPostalCode, defaultDestinationId, defaultSubdistrict])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // Fetch destinations when user types at least 3 characters
  useEffect(() => {
    if (!searchQuery || searchQuery.trim().length < 3) {
      setResults([])
      setLoading(false)
      return
    }

    setLoading(true)
    const timer = setTimeout(() => {
      const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
      const publishableKey = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

      fetch(`${backendUrl}/store/rajaongkir/destinations?search=${encodeURIComponent(searchQuery.trim())}`, {
        headers: {
          "x-publishable-api-key": publishableKey,
          "Accept": "application/json",
        },
      })
        .then(async (res) => {
          if (!res.ok) {
            return { destinations: [] }
          }
          return res.json()
        })
        .then((res) => {
          setResults(res.destinations || [])
          setShowDropdown(true)
        })
        .catch(() => {
          setResults([])
        })
        .finally(() => {
          setLoading(false)
        })
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleSelect = (item: DestinationItem) => {
    const subName = item.subdistrict_name || item.district_name || ""
    const cityName = item.city_name || ""
    const provName = item.province_name || ""
    const zip = item.zip_code || ""

    const displayLabel = item.label || [subName, cityName, provName, zip].filter(Boolean).join(", ")
    setSearchQuery(displayLabel)
    setSelectedProvince(provName)
    setSelectedCity(cityName)
    setSelectedDestinationId(String(item.id))
    setPostalCode(zip)
    setShowDropdown(false)
  }

  return (
    <div className="relative col-span-2" ref={dropdownRef}>
      {/* Hidden input for destination_id submission */}
      <input type="hidden" name={`${prefix}destination_id`} value={selectedDestinationId} />

      <div className="relative mb-2">
        <Input
          topLabel="Cari Kecamatan / Kota / Kode Pos"
          name={`${prefix}location_search`}
          placeholder="Ketik minimal 3 huruf (mis. Lowokwaru atau Malang)..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value)
            setShowDropdown(true)
          }}
          onFocus={() => {
            if (results.length > 0) {
              setShowDropdown(true)
            }
          }}
          required={required && !selectedDestinationId}
          data-testid={`${prefix}location-search-input`}
        />
        {loading && (
          <div className="absolute right-3 top-9 text-xs text-ui-fg-subtle">Mencari...</div>
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <ul className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-md border bg-white shadow-lg text-sm">
          {results.map((item) => (
            <li
              key={item.id}
              onClick={() => handleSelect(item)}
              className="cursor-pointer px-4 py-2 hover:bg-gray-100 border-b border-gray-100 last:border-b-0"
            >
              <div className="font-medium text-ui-fg-base">
                {item.subdistrict_name} {item.district_name ? `(${item.district_name})` : ""} - {item.city_name}
              </div>
              <div className="text-xs text-ui-fg-subtle">
                Provinsi: {item.province_name} | Kode Pos: {item.zip_code}
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Display autofilled fields or allow edits */}
      <div className="grid grid-cols-1 small:grid-cols-3 gap-2 mt-2">
        <Input
          label="Provinsi"
          name={`${prefix}province`}
          value={selectedProvince}
          onChange={(e) => setSelectedProvince(e.target.value)}
          required={required}
          data-testid={`${prefix}province-input`}
        />
        <Input
          label="Kota / Kabupaten"
          name={`${prefix}city`}
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          required={required}
          data-testid={`${prefix}city-input`}
        />
        <Input
          label="Kode Pos"
          name={`${prefix}postal_code`}
          value={postalCode}
          onChange={(e) => setPostalCode(e.target.value)}
          required={required}
          data-testid={`${prefix}postal-code-input`}
        />
      </div>
    </div>
  )
}
