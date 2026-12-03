import { 
    Badge,
    Box,
    Spinner,
    Table,
    Text, 
    VStack,
} from "@chakra-ui/react";

function TableResults({ results , isLoading, usarPosCategoria = false }) {
    if (isLoading) {
        return (
            <VStack
                w="100%"
                maxW={{ base: '100%', lg: '900px'}}
                mx="auto"
            >
                <Spinner colorPalette="teal"/>
                <Text>Cargando Resultados...</Text>
            </VStack>
        )
    }

    return (
        <Box
            as="section"
            w="100%"
            maxW={{ base: "100%", lg: "900px", xl: "1200px"}}
            mx="auto"
            p={{ base: 4}}
        >
            <Box
                w="100%"
                overflowX={{ base: "auto"}}
            >
                <Table.Root variant="outline">
                    <Table.Header bg="teal">
                        <Table.Row>
                            <Table.ColumnHeader color="white">Pos.</Table.ColumnHeader>
                            <Table.ColumnHeader color="white">#</Table.ColumnHeader>
                            <Table.ColumnHeader color="white">Nombre</Table.ColumnHeader>
                            <Table.ColumnHeader color="white">Ruta</Table.ColumnHeader>
                            <Table.ColumnHeader color="white">Tiempo</Table.ColumnHeader>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {results.map((result) => {
                            const pos = usarPosCategoria ? result.position : result.overallPosition;
                            const isTerminado = result.status === "Terminado";
                            const isSinLugar = result.status === "Sin lugar";

                            return (
                                <Table.Row key={result._id}>
                                    <Table.Cell>
                                        {!isTerminado ? (
                                            <Badge colorPalette="gray" borderRadius="full" size="sm">
                                                {result.status}
                                            </Badge>
                                        ) : (
                                            <VStack align="start" gap={0.5}>
                                                {pos === 1 ? (
                                                    <Badge bg="#F59E0B" borderRadius="full" color="teal">
                                                        1er Lugar
                                                    </Badge>
                                                ) : pos === 2 ? (
                                                    <Badge bg="#94A3B8" borderRadius="full" color="teal">
                                                        2do Lugar
                                                    </Badge>
                                                ) : pos === 3 ? (
                                                    <Badge bg="#B45309" borderRadius="full" color="teal">
                                                        3er Lugar
                                                    </Badge>
                                                ) : (
                                                    <Text fontWeight="medium">{pos}</Text>
                                                )}

                                                {result.tie && (
                                                    <Text fontSize="xs" color="gray.500">
                                                        Empate
                                                    </Text>
                                                )}
                                            </VStack>
                                        )}
                                    </Table.Cell>
                                    <Table.Cell display={{ base: 'none', md: "table-cell" }}>
                                        {result.number}
                                    </Table.Cell>

                                    <Table.Cell>
                                        <VStack align="start" gap={0.5}>
                                            <Text fontWeight="medium">{result.name}</Text>

                                            <Text fontSize="xs" color="gray.600">
                                                {[result.club, result.category].filter(Boolean).join(" · ")}
                                            </Text>

                                            <Text fontSize="xs" color="gray.500" display={{ base: 'block', md: 'none' }}>
                                                #{result.number} · {result.route}
                                            </Text>

                                            {isSinLugar && result.note && (
                                                <Text fontSize="xs" color="orange.600" fontStyle="italic">
                                                    {result.note}
                                                </Text>
                                            )}
                                        </VStack>
                                    </Table.Cell>

                                    <Table.Cell display={{ base: 'none', md: 'table-cell' }}>
                                        {result.route}
                                    </Table.Cell>

                                    <Table.Cell>
                                        {isTerminado ? result.time: "—"}
                                    </Table.Cell>
                                </Table.Row>
                            )
                        })}
                    </Table.Body>
                </Table.Root>
            </Box>
        </Box>
    )
}

export default TableResults;