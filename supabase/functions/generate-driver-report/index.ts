import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import * as XLSX from "https://deno.land/x/sheetjs@v0.18.3/xlsx.mjs"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 1. Initialize Supabase Client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('APP_SERVICE_ROLE_KEY') ?? ''
    )

    console.log('Fetching driver entries...')

    // 2. Fetch all driver entries with driver names joined
    const { data: entries, error: fetchError } = await supabaseClient
      .from('driver_entries')
      .select('*, drivers(name)')
      .order('date', { ascending: false })

    if (fetchError) throw fetchError

    if (!entries || entries.length === 0) {
      return new Response(JSON.stringify({ error: 'No entries found to export' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 404,
      })
    }

    // 3. Prepare data for Excel
    const reportData = entries.map((item: any) => ({
      'Date': item.date,
      'City / Area': item.city,
      'Customer': item.customer,
      'Driver': item.drivers?.name || 'Unknown',
      'Vehicle': item.vehicle,
      'Water Consumption (L)': item.water_consumption,
      'Cash (₹)': item.cash,
    }))

    // 4. Generate Excel using SheetJS
    const worksheet = XLSX.utils.json_to_sheet(reportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Driver_Report")
    
    // Generate buffer (binary)
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' })

    // 5. Upload to Supabase Storage (Fixed name for Overwrite logic)
    const fileName = `reports/master_driver_report.xlsx`
    const { data: uploadData, error: uploadError } = await supabaseClient
      .storage
      .from('reports')
      .upload(fileName, excelBuffer, {
        contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        upsert: true
      })

    if (uploadError) throw uploadError

    // 6. Get Public URL
    const { data: { publicUrl } } = supabaseClient
      .storage
      .from('reports')
      .getPublicUrl(fileName)

    console.log('Report generated and uploaded:', publicUrl)

    return new Response(
      JSON.stringify({ url: publicUrl }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )

  } catch (error) {
    console.error('Error generating report:', error.message)
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    )
  }
})
