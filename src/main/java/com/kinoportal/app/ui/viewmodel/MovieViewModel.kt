package com.kinoportal.app.ui.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.kinoportal.app.data.model.Movie
import com.kinoportal.app.data.repository.MovieRepository
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

/**
 * UI State muhitlari (Yuklanish, Muvaffaqiyatli, Xatolik)
 */
sealed class UiState<out T> {
    object Loading : UiState<Nothing>()
    data class Success<T>(val data: T) : UiState<T>()
    data class Error(val message: String) : UiState<Nothing>()
}

class MovieViewModel(
    private val repository: MovieRepository = MovieRepository()
) : ViewModel() {

    private val _moviesState = MutableStateFlow<UiState<List<Movie>>>(UiState.Loading)
    val moviesState: StateFlow<UiState<List<Movie>>> = _moviesState

    private var searchJob: Job? = null

    init {
        loadMovies()
    }

    /**
     * Kinolarni backend API'dan yuklaydi
     */
    fun loadMovies(query: String? = null) {
        _moviesState.value = UiState.Loading
        viewModelScope.launch {
            val result = repository.fetchMovies(query)
            result.onSuccess { movies ->
                _moviesState.value = UiState.Success(movies)
            }.onFailure { exception ->
                val errorMsg = exception.localizedMessage ?: "Internetga ulanishda xatolik yuz berdi"
                _moviesState.value = UiState.Error(errorMsg)
            }
        }
    }

    /**
     * Qidiruv so'zini debounce (400ms) bilan qidiradi
     */
    fun searchMoviesDebounced(query: String) {
        searchJob?.cancel()
        searchJob = viewModelScope.launch {
            delay(400)
            loadMovies(query.trim())
        }
    }
}
