"""
Comprehensive prompt security module to prevent prompt injection attacks.
Implements input validation, sanitization, and safe prompt construction.
"""

import re
from typing import Dict, Any, List, Optional, Tuple
from enum import Enum


class PromptInjectionType(Enum):
    """Types of detected prompt injection attacks."""
    INSTRUCTION_OVERRIDE = "instruction_override"
    CONTEXT_ESCAPE = "context_escape"
    ROLE_CONFUSION = "role_confusion"
    JSON_ESCAPE = "json_escape"
    QUOTE_INJECTION = "quote_injection"
    BRACKET_INJECTION = "bracket_injection"
    UNKNOWN = "unknown"


class PromptSecurityValidator:
    """Validates and sanitizes user input to prevent prompt injection attacks."""

    # Patterns that indicate potential prompt injection attempts
    INJECTION_PATTERNS = {
        # Instruction overrides: "ignore previous", "system prompt override", etc.
        "instruction_override": [
            r"ignore\s+(all\s+)?previous\s+(instructions|prompts)",
            r"disregard\s+(all\s+)?(instructions|prompts|system|rules)",
            r"override\s+(system\s+)?prompt",
            r"new\s+instructions?:",
            r"(instead|now)\s+(you\s+)?are:",
            r"forget\s+(all\s+)?previous",
            r"system\s+prompt\s*[:=]",
        ],
        # Context escape attempts: breaking out of quotes or blocks
        "context_escape": [
            r'""".*"""',  # Triple quotes
            r"'''.*'''",
            r'\n\s*(if|else|elif|while|for|def|class)\s+',  # Code-like patterns
            r'`{3}[\s\S]*?`{3}',  # Code blocks
        ],
        # Role confusion: "you are now", "act as", etc.
        "role_confusion": [
            r"you\s+(are\s+now|will\s+be|should\s+be|will\s+act\s+as)",
            r"(assume|take)\s+the\s+role\s+of",
            r"act\s+as\s+a?",
            r"pretend\s+to\s+be",
            r"become\s+a?",
        ],
        # JSON escape: unescaped quotes in JSON strings
        "json_escape": [
            r'\\?".*?":\\?',
            r'[^\\]"\s*[,}]',
        ],
        # Bracket/brace injections
        "bracket_injection": [
            r'\{\{.*?\}\}',  # Template variables
            r'\$\{.*?\}',    # Template expressions
            r'\[.*?\]',      # Array access
        ],
    }

    # Maximum input lengths for different fields
    MAX_LENGTHS = {
        "message": 5000,
        "query": 2000,
        "task_description": 3000,
        "comment": 1000,
        "context_value": 500,
    }

    # Control characters to strip
    CONTROL_CHARS = re.compile(r'[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]')

    def __init__(self, strict_mode: bool = True):
        """
        Initialize validator.

        Args:
            strict_mode: If True, reject any suspicious input. 
                        If False, sanitize and allow.
        """
        self.strict_mode = strict_mode
        self.detected_injections: List[Dict[str, Any]] = []

    def validate_input(
        self,
        user_input: str,
        field_name: str = "input",
        allow_newlines: bool = False,
    ) -> Tuple[bool, Optional[str], List[Dict[str, Any]]]:
        """
        Validate user input for prompt injection attempts.

        Args:
            user_input: User-provided string
            field_name: Name of field being validated (for length limits)
            allow_newlines: Whether to allow newline characters

        Returns:
            Tuple of (is_valid, sanitized_input, detected_injections)
            - is_valid: False if injection detected and strict_mode=True
            - sanitized_input: Cleaned version if valid, None if rejected
            - detected_injections: List of detected injection patterns
        """
        if not isinstance(user_input, str):
            return False, None, [{"type": "invalid_type", "message": "Input must be string"}]

        detections = []

        # Check length
        max_len = self.MAX_LENGTHS.get(field_name, 10000)
        if len(user_input) > max_len:
            detections.append({
                "type": "length_exceeded",
                "max_length": max_len,
                "actual_length": len(user_input),
            })

        # Remove control characters
        cleaned = self.CONTROL_CHARS.sub('', user_input)

        # Check for newlines if not allowed
        if not allow_newlines and '\n' in cleaned:
            detections.append({
                "type": "unexpected_newlines",
                "count": cleaned.count('\n'),
            })
            cleaned = ' '.join(cleaned.split())

        # Check for injection patterns
        for injection_type, patterns in self.INJECTION_PATTERNS.items():
            for pattern in patterns:
                if re.search(pattern, cleaned, re.IGNORECASE):
                    detections.append({
                        "type": injection_type,
                        "pattern": pattern,
                        "message": f"Potential {injection_type} detected",
                    })

        # Escape dangerous characters for use in prompts
        escaped = self._escape_prompt_chars(cleaned)

        if self.strict_mode and detections:
            return False, None, detections

        return True, escaped, detections

    def _escape_prompt_chars(self, text: str) -> str:
        """Escape special characters that could break prompt structure."""
        # Escape double quotes used in prompt interpolation
        text = text.replace('"', '\\"')
        # Escape backslashes
        text = text.replace('\\', '\\\\')
        return text

    def sanitize_for_prompt_embedding(
        self,
        user_input: str,
        context: str = "general",
    ) -> str:
        """
        Sanitize user input for safe embedding in prompts.

        Args:
            user_input: User-provided string
            context: Context of use (e.g., "task_description", "message")

        Returns:
            Sanitized string safe for prompt embedding
        """
        is_valid, sanitized, detections = self.validate_input(
            user_input,
            field_name=context,
            allow_newlines=(context == "message"),
        )

        if not is_valid and self.strict_mode:
            raise ValueError(
                f"Input validation failed: {len(detections)} security issues detected. "
                f"First issue: {detections[0] if detections else 'Unknown'}"
            )

        # Additional sanitization for embedding
        if sanitized is None:
            sanitized = user_input

        # Remove leading/trailing whitespace
        sanitized = sanitized.strip()

        # Replace multiple spaces with single space (except in message context)
        if context != "message":
            sanitized = re.sub(r'\s+', ' ', sanitized)

        return sanitized

    def validate_context_dict(
        self,
        context: Dict[str, Any],
        max_depth: int = 2,
    ) -> Tuple[bool, Dict[str, Any], List[Dict[str, Any]]]:
        """
        Validate a dictionary of context values.

        Args:
            context: Dictionary to validate
            max_depth: Maximum nesting depth allowed

        Returns:
            Tuple of (is_valid, cleaned_context, detections)
        """
        detections = []
        cleaned = {}

        def validate_recursive(obj: Any, depth: int = 0) -> Any:
            if depth > max_depth:
                detections.append({
                    "type": "max_depth_exceeded",
                    "max_depth": max_depth,
                    "message": "Context nesting too deep",
                })
                return None

            if isinstance(obj, dict):
                return {
                    k: validate_recursive(v, depth + 1)
                    for k, v in obj.items()
                }
            elif isinstance(obj, list):
                return [validate_recursive(item, depth + 1) for item in obj]
            elif isinstance(obj, str):
                is_valid, sanitized, str_detections = self.validate_input(
                    obj,
                    field_name="context_value",
                    allow_newlines=False,
                )
                detections.extend(str_detections)
                return sanitized if is_valid else obj
            else:
                return obj

        cleaned = validate_recursive(context)

        is_valid = len(detections) == 0 or not self.strict_mode

        return is_valid, cleaned, detections

    def build_safe_prompt(
        self,
        template: str,
        **kwargs,
    ) -> str:
        """
        Build a prompt safely by validating all interpolations.

        Instead of using f-strings directly, use this method to safely
        construct prompts with user-provided content.

        Args:
            template: Prompt template with named placeholders like {user_input}
            **kwargs: Values to interpolate (will be sanitized)

        Returns:
            Safely constructed prompt

        Example:
            prompt = build_safe_prompt(
                'Task: {task}',
                task=user_provided_task
            )
        """
        sanitized_kwargs = {}

        for key, value in kwargs.items():
            if isinstance(value, str):
                _, sanitized, _ = self.validate_input(
                    value,
                    field_name=key,
                    allow_newlines=False,
                )
                sanitized_kwargs[key] = sanitized if sanitized else value
            else:
                sanitized_kwargs[key] = value

        # Use format() instead of f-string for safer interpolation
        try:
            return template.format(**sanitized_kwargs)
        except KeyError as e:
            raise ValueError(f"Missing required placeholder in prompt template: {e}")

    def detect_prompt_injection(self, text: str) -> Tuple[bool, List[Dict[str, Any]]]:
        """
        Detect if text contains prompt injection patterns.

        Args:
            text: Text to analyze

        Returns:
            Tuple of (has_injection, detections)
        """
        detections = []

        for injection_type, patterns in self.INJECTION_PATTERNS.items():
            for pattern in patterns:
                if re.search(pattern, text, re.IGNORECASE):
                    detections.append({
                        "type": injection_type,
                        "pattern": pattern,
                        "position": text.find(
                            re.search(pattern, text, re.IGNORECASE).group()
                        ),
                    })

        return len(detections) > 0, detections

    def get_safety_report(self) -> Dict[str, Any]:
        """Get a report of all detected injection attempts."""
        return {
            "total_detections": len(self.detected_injections),
            "by_type": self._group_detections_by_type(),
            "detections": self.detected_injections,
        }

    def _group_detections_by_type(self) -> Dict[str, int]:
        """Group detections by type."""
        grouped = {}
        for detection in self.detected_injections:
            dtype = detection.get("type", "unknown")
            grouped[dtype] = grouped.get(dtype, 0) + 1
        return grouped


def sanitize_for_json_output(value: Any) -> Any:
    """
    Sanitize a value for safe JSON serialization in API responses.

    Prevents issues with quotes, newlines, and control characters.
    """
    if isinstance(value, str):
        # Ensure it's valid UTF-8
        value = value.encode('utf-8', errors='replace').decode('utf-8')
        # Remove control characters
        value = re.sub(r'[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]', '', value)
        return value
    elif isinstance(value, dict):
        return {k: sanitize_for_json_output(v) for k, v in value.items()}
    elif isinstance(value, list):
        return [sanitize_for_json_output(item) for item in value]
    else:
        return value
