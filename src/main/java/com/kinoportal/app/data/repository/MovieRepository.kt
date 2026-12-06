package com.kinoportal.app.data.repository

import com.kinoportal.app.data.api.MovieApiService
import com.kinoportal.app.data.api.RetrofitClient
import com.kinoportal.app.data.model.Movie
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/**
 * Internet so'rovlarini fon oqimida (Dispatchers.IO) bajaruvchi Repository
 */
class MovieRepository(
    private val apiService: MovieApiService = RetrofitClient.instance
) {

    /**
     * Kinolar ro'yxatini va qidiruv natijalarini olib keladi
     */
    suspend fun fetchMovies(query: String? = null): Result<List<Movie>> {
        return withContext(Dispatchers.IO) {
            try {
                val response = apiService.getMovies(query.takeIf { !it.isNullOrBlank() })
                if (response.isSuccessful) {
                    val movies = response.body() ?: emptyList()
                    Result.success(movies)
                } else {
                    Result.failure(Exception("Server xatoligi: ${response.code()} ${response.message()}"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }

    /**
     * Kod bo'yicha bitta kinoni olib keladi
     */
    suspend fun fetchMovieByCode(code: String): Result<Movie> {
        return withContext(Dispatchers.IO) {
            try {
                val response = apiService.getMovieByCode(code)
                if (response.isSuccessful && response.body() != null) {
                    Result.success(response.body()!!)
                } else {
                    Result.failure(Exception("Kino topilmadi (#$code)"))
                }
            } catch (e: Exception) {
                Result.failure(e)
            }
        }
    }
}
