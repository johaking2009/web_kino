package com.kinoportal.app.data.api

import com.kinoportal.app.data.model.Movie
import retrofit2.Response
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

/**
 * Retrofit API Service interfeysi
 * Backend URL: https://kino-portal-backend.onrender.com/api/movies
 */
interface MovieApiService {

    /**
     * Kinolar ro'yxatini va qidiruvni (?q=query) olib keladi
     */
    @GET("api/movies")
    suspend fun getMovies(
        @Query("q") query: String? = null
    ): Response<List<Movie>>

    /**
     * Kod bo'yicha bitta kinoni olib keladi (/api/movies/:code)
     */
    @GET("api/movies/{code}")
    suspend fun getMovieByCode(
        @Path("code") code: String
    ): Response<Movie>
}
