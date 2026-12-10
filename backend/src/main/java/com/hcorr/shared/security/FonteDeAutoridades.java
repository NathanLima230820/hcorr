package com.hcorr.shared.security;

import java.util.List;
import java.util.Optional;

public interface FonteDeAutoridades {

    Optional<List<String>> autoridadesDe(String login);
}
