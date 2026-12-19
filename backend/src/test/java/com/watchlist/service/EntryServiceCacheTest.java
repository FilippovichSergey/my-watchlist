package com.watchlist.service;

import com.watchlist.config.TmdbProperties;
import com.watchlist.dto.EntryUpdateRequest;
import com.watchlist.model.Category;
import com.watchlist.model.Entry;
import com.watchlist.model.TmdbMediaType;
import com.watchlist.repository.EntryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;

/** Anonymous reads must not reach the database, which is billed while awake; writes must show at once. */
class EntryServiceCacheTest {

    static final EntryUpdateRequest EDIT = new EntryUpdateRequest(Category.MOVIE, 9, null, null, null);

    final EntryRepository repository = mock(EntryRepository.class);
    final Clock clock = mock(Clock.class);
    final EntryService service = new EntryService(repository, mock(TmdbService.class),
            new TmdbProperties("token", "", "https://api.example.com", "https://img.example.com", 30), clock);

    @BeforeEach
    void oneStoredEntry() {
        given(clock.instant()).willReturn(Instant.EPOCH);
        given(repository.findAllByOrderByCreatedAtDesc()).willReturn(List.of(entry("Old title")));
        given(repository.findById(1L)).willReturn(Optional.of(entry("New title")));
        given(repository.updateOwnerFields(anyLong(), any(), any(), any(), any(), any())).willReturn(1);
    }

    static Entry entry(String title) {
        Entry e = new Entry();
        e.setId(1L);
        e.setTmdbId(10);
        e.setMediaType(TmdbMediaType.MOVIE);
        e.setCategory(Category.MOVIE);
        e.setTitle(title);
        return e;
    }

    @Test
    void repeatedReadsAndMissingIdsCostOneQueryInAll() {
        service.findAll();
        service.findAll();
        assertThat(service.findOne(1).title()).isEqualTo("Old title");
        for (int i = 0; i < 3; i++) {
            assertThatThrownBy(() -> service.findOne(999_999)).isInstanceOf(ResponseStatusException.class);
        }

        verify(repository, times(1)).findAllByOrderByCreatedAtDesc();
        verify(repository, never()).findById(anyLong());
    }

    @Test
    void anEditOrADeletionShowsInTheNextRead() {
        service.findAll();
        given(repository.findAllByOrderByCreatedAtDesc()).willReturn(List.of(entry("New title")));
        service.update(1, EDIT);
        assertThat(service.findAll()).extracting("title").containsExactly("New title");

        given(repository.findAllByOrderByCreatedAtDesc()).willReturn(List.of());
        service.delete(1);
        assertThat(service.findAll()).isEmpty();
    }

    @Test
    void aListReadWhileAnEditIsCommittedIsNotKept() {
        given(repository.findAllByOrderByCreatedAtDesc())
                .willAnswer(inv -> {
                    service.update(1, EDIT); // commits after this read took its data
                    return List.of(entry("Old title"));
                })
                .willReturn(List.of(entry("New title")));
        service.findAll();

        assertThat(service.findAll()).extracting("title").containsExactly("New title");
    }

    @Test
    void theListIsReadAgainAfterItsMaximumAge() {
        service.findAll();
        given(clock.instant()).willReturn(Instant.EPOCH.plus(EntryService.MAX_AGE));
        service.findAll();

        verify(repository, times(2)).findAllByOrderByCreatedAtDesc();
    }
}
