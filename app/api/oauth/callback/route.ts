export const runtime = 'edge'

import { NextRequest, NextResponse } from 'next/server'

const OAUTH_TOKEN_URL = 'https://www.ruanftrix.cn/oauth/token'

export async function POST(request: NextRequest) {
  try {
    let body
    try {
      body = await request.json()
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON body' },
        { status: 400 }
      )
    }

    const { code, redirect_uri } = body

    console.log('Received body:', JSON.stringify({ code, redirect_uri }))
    console.log('RUANM_OAUTH_CLIENT_ID:', process.env.RUANM_OAUTH_CLIENT_ID)
    console.log('RUANM_OAUTH_CLIENT_SECRET:', process.env.RUANM_OAUTH_CLIENT_SECRET)
    console.log('RUANM_OAUTH_REDIRECT_URI:', process.env.RUANM_OAUTH_REDIRECT_URI)

    if (!code) {
      return NextResponse.json(
        { error: 'Missing authorization code' },
        { status: 400 }
      )
    }

    const clientId = process.env.RUANM_OAUTH_CLIENT_ID
    const clientSecret = process.env.RUANM_OAUTH_CLIENT_SECRET
    const expectedRedirectUri = process.env.RUANM_OAUTH_REDIRECT_URI || redirect_uri

    if (!clientId || !clientSecret) {
      console.error('OAuth configuration error: missing clientId or clientSecret', {
        hasClientId: !!clientId,
        hasClientSecret: !!clientSecret
      })
      return NextResponse.json(
        { error: 'OAuth configuration error', details: 'Missing client credentials' },
        { status: 500 }
      )
    }

    const requestBody = {
      grant_type: 'authorization_code',
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: expectedRedirectUri,
    }

    console.log('OAuth token request body:', JSON.stringify(requestBody))

    const tokenResponse = await fetch(OAUTH_TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    })

    const responseText = await tokenResponse.text()
    console.log('OAuth token response status:', tokenResponse.status)
    console.log('OAuth token response body:', responseText)

    if (!tokenResponse.ok) {
      return NextResponse.json(
        { error: 'Failed to exchange authorization code', details: responseText },
        { status: tokenResponse.status }
      )
    }

    let tokenData
    try {
      tokenData = JSON.parse(responseText)
    } catch {
      return NextResponse.json(
        { error: 'Invalid token response', details: responseText },
        { status: 500 }
      )
    }

    return NextResponse.json(tokenData)
  } catch (error) {
    console.error('OAuth token exchange error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    )
  }
}