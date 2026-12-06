package com.kinoportal.app.data.model

import com.google.gson.annotations.SerializedName

/**
 * Backend API'dan qaytadigan Kino ma'lumotlar modeli
 * API URL: https://kino-portal-backend.onrender.com/api/movies
 */
data class Movie(
    @SerializedName("code")
    val code: String? = "",

    @SerializedName("title")
    val title: String? = "",

    @SerializedName("genre")
    val genre: String? = "",

    @SerializedName("language")
    val language: String? = "",

    @SerializedName("country")
    val country: String? = "",

    @SerializedName("playerUrl")
    val playerUrl: String? = "",

    @SerializedName("downloadUrl")
    val downloadUrl: String? = "",

    @SerializedName("posterUrl")
    val posterUrl: String? = "",

    @SerializedName("year")
    val year: Int? = null,

    @SerializedName("rating")
    val rating: Double? = null,

    @SerializedName("quality")
    val quality: String? = "HD"
) {
    /**
     * Agar downloadUrl mavjud bo'lsa o'shani,
     * bo'lmasa https://t.me/Kino_portali_bot?start=KOD bot havolasini qaytaradi.
     */
    fun getEffectiveDownloadUrl(): String {
        return if (!downloadUrl.isNullOrBlank()) {
            downloadUrl
        } else {
            val movieCode = code.orEmpty().trim()
            "https://t.me/Kino_portali_bot?start=$movieCode"
        }
    }

    /**
     * Kod formatini #101 ko'rinishida beradi
     */
    fun getFormattedCode(): String {
        return if (!code.isNullOrBlank()) "#$code" else "#000"
    }
}
