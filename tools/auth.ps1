$env:SHOPIFY_CLI_NO_ANALYTICS = "1"
$scopes = "read_products,write_products,read_orders,write_orders,read_customers,read_themes,write_themes,read_content,write_content,read_online_store_pages,write_online_store_pages,read_inventory,write_inventory,read_fulfillments,write_fulfillments,read_shipping,write_shipping,read_discounts,write_discounts,read_metaobjects,write_metaobjects,read_metaobject_definitions,write_metaobject_definitions,read_reports,read_analytics,read_translations,read_locales,read_marketing_events,read_returns,read_publications,read_markets,write_markets,read_payment_settings"
Write-Host "正在发起 Shopify 授权，浏览器打开后用店主账号登录并点击 安装/允许" -ForegroundColor Yellow
shopify store auth --store xhj8pg-ir.myshopify.com --scopes $scopes --verbose *>&1 |
  Tee-Object -FilePath "C:\Users\Administrator\AppData\Local\Temp\opencode\shopify-auth2.log"
