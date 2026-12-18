"use client"

import React from "react"

import AccountInfo from "../account-info"
import { HttpTypes } from "@medusajs/types"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
}

const ProfileEmail: React.FC<MyInformationProps> = ({ customer }) => {
  return (
    <AccountInfo
      label="Email"
      currentInfo={
        <div className="flex flex-col items-end">
          <span className="font-semibold" data-testid="current-info">
            {customer.email}
          </span>
          <span className="text-ui-fg-subtle text-xs mt-1 text-right">
            Email akun terhubung dengan login/SSO dan tidak dapat diubah
          </span>
        </div>
      }
      editable={false}
      clearState={() => {}}
      data-testid="account-email-editor"
    />
  )
}

export default ProfileEmail
