class UnsupportedOperationError(Exception):
    pass


def uppercase(text: str) -> str:
    return text.upper()


def lowercase(text: str) -> str:
    return text.lower()


def reverse_string(text: str) -> str:
    return text[::-1]


def word_count(text: str) -> str:
    return str(len(text.split()))


OPERATIONS = {
    "UPPERCASE": uppercase,
    "LOWERCASE": lowercase,
    "REVERSE_STRING": reverse_string,
    "WORD_COUNT": word_count,
}


def run_operation(operation_type: str, input_text: str) -> str:
    handler = OPERATIONS.get(operation_type)
    if handler is None:
        raise UnsupportedOperationError(f"Unsupported operation: {operation_type}")
    return handler(input_text)
