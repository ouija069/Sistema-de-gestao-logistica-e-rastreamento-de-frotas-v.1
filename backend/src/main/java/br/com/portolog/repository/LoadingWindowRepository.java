package br.com.portolog.repository;

import br.com.portolog.domain.LoadingWindow;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LoadingWindowRepository extends JpaRepository<LoadingWindow, Long> {}