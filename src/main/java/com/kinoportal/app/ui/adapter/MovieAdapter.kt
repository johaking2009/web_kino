package com.kinoportal.app.ui.adapter

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.kinoportal.app.data.model.Movie
import com.kinoportal.app.databinding.ItemMovieBinding

class MovieAdapter : ListAdapter<Movie, MovieAdapter.MovieViewHolder>(MovieDiffCallback()) {

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): MovieViewHolder {
        val binding = ItemMovieBinding.inflate(LayoutInflater.from(parent.context), parent, false)
        return MovieViewHolder(binding)
    }

    override fun onBindViewHolder(holder: MovieViewHolder, position: Int) {
        holder.bind(getItem(position))
    }

    class MovieViewHolder(private val binding: ItemMovieBinding) : RecyclerView.ViewHolder(binding.root) {

        fun bind(movie: Movie) {
            val context = binding.root.context

            binding.tvMovieTitle.text = movie.title.orEmpty().ifBlank { "Nomsiz kino" }
            binding.tvMovieCode.text = movie.getFormattedCode()

            // Genre, Language, Country
            val genreText = movie.genre.orEmpty().ifBlank { "Noma'lum janr" }
            val langText = movie.language.orEmpty().ifBlank { "O'zbekcha" }
            val countryText = movie.country.orEmpty().ifBlank { "Xalqaro" }

            binding.tvMovieGenre.text = genreText
            binding.tvMovieLanguage.text = langText
            binding.tvMovieCountry.text = countryText

            // 1. "Ko'rish" tugmasi (playerUrl bor bo'lsa)
            if (!movie.playerUrl.isNullOrBlank()) {
                binding.btnWatch.visibility = View.VISIBLE
                binding.btnWatch.setOnClickListener {
                    openUrlInBrowser(context, movie.playerUrl)
                }
            } else {
                binding.btnWatch.visibility = View.GONE
            }

            // 2. "Botdan yuklab olish" tugmasi
            binding.btnBotDownload.setOnClickListener {
                val downloadUrl = movie.getEffectiveDownloadUrl()
                openUrlInBrowser(context, downloadUrl)
            }
        }

        private fun openUrlInBrowser(context: Context, url: String) {
            try {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url)).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            } catch (e: Exception) {
                Toast.makeText(context, "Havolani ochib bo'lmadi: ${e.localizedMessage}", Toast.LENGTH_SHORT).show()
            }
        }
    }

    class MovieDiffCallback : DiffUtil.ItemCallback<Movie>() {
        override fun areItemsTheSame(oldItem: Movie, newItem: Movie): Boolean {
            return oldItem.code == newItem.code
        }

        override fun areContentsTheSame(oldItem: Movie, newItem: Movie): Boolean {
            return oldItem == newItem
        }
    }
}
