import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getPublicHeroPhotos,
} from "../../services/hero-photo/hero-photo.service.ts";

import type {
    IHeroPhoto,
} from "../../services/hero-photo/IHeroPhoto.interfaces.ts";


export function useHeroPhotos() {
    const [
        photos,
        setPhotos,
    ] =
        useState<IHeroPhoto[]>(
            [],
        );


    const [
        loading,
        setLoading,
    ] =
        useState(
            true,
        );


    const [
        error,
        setError,
    ] =
        useState<string | null>(
            null,
        );


    /*
     * =========================================================
     * Initial load
     * =========================================================
     */

    useEffect(
        () => {
            let ignore =
                false;


            getPublicHeroPhotos()
                .then(
                    (
                        data,
                    ) => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setPhotos(
                            data,
                        );

                        setError(
                            null,
                        );
                    },
                )
                .catch(
                    (
                        err:
                        unknown,
                    ) => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setError(
                            err instanceof Error
                                ? err.message
                                : "No se pudieron cargar las fotografías.",
                        );
                    },
                )
                .finally(
                    () => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setLoading(
                            false,
                        );
                    },
                );


            return () => {
                ignore =
                    true;
            };
        },
        [],
    );


    /*
     * =========================================================
     * Manual reload
     * =========================================================
     */

    const reloadPhotos =
        useCallback(
            async () => {
                try {
                    setLoading(
                        true,
                    );

                    setError(
                        null,
                    );


                    const data =
                        await getPublicHeroPhotos();


                    setPhotos(
                        data,
                    );
                } catch (
                    err
                    ) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "No se pudieron cargar las fotografías.",
                    );
                } finally {
                    setLoading(
                        false,
                    );
                }
            },
            [],
        );


    return {
        photos,
        loading,
        error,
        reloadPhotos,
    };
}